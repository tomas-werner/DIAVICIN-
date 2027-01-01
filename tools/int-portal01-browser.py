"""Recette locale portail, aucune identité ou requête distante."""
import functools,http.server,json,os,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*_): pass
    def do_GET(self):
        if self.path.startswith('/api/'):
            self.send_response(503);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(b'{"ok":false}')
        else: super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root/'public')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
user={'role':'editor','product':'portal','companyId':'11111111-1111-4111-8111-111111111111','userId':'22222222-2222-4222-8222-222222222222','permissions':['read','create']}
dossier='33333333-3333-4333-8333-333333333333'
try:
    with sync_playwright() as p:
        opts={'args':['--no-sandbox']}
        if os.environ.get('CHROMIUM_EXECUTABLE'):opts['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
        browser=p.chromium.launch(**opts)
        for width in (320,390,1440):
            page=browser.new_page(viewport={'width':width,'height':900},locale='fr-FR')
            page.goto(f'http://127.0.0.1:{srv.server_port}/',wait_until='networkidle')
            rows=[]
            def api(route):
                req=route.request
                if '/api/auth/me' in req.url:body={'ok':True,'user':user}
                elif '/api/portal?view=buyer' in req.url:body={'ok':True,'durable':True,'rows':[{'id':dossier,'external_ref':'FICTIF-A','status':'En cours'}]}
                elif '/api/portal?view=requests' in req.url:
                    assert req.headers['x-diavicin-expected-identity']==user['companyId']+'|'+user['userId']
                    if req.method=='POST':
                        assert req.post_data_json=={'action':'create','dossierId':dossier,'category':'document'}
                        rows.append({'id':'fixture','dossier_id':dossier,'category':'document','created_at':'TEST'})
                        body={'ok':True,'durable':True,'sent':False,'record':rows[0]}
                    else:body={'ok':True,'durable':True,'rows':rows}
                else:body={'ok':False}
                route.fulfill(status=200 if body['ok'] else 503,content_type='application/json',body=json.dumps(body))
            page.route('**/api/**',api)
            page.evaluate("(u)=>{window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:u}));window.dispatchEvent(new CustomEvent('diavicin:record-context',{detail:{module:'portails',form:'Portail acquéreur'}}));}",user)
            page.locator('#portalPanel summary').click()
            page.locator('#portalLoad').focus();page.keyboard.press('Enter')
            page.wait_for_selector('#portalRows p')
            assert 'FICTIF-A' in page.locator('#portalRows').inner_text()
            page.evaluate("window.dispatchEvent(new CustomEvent('diavicin:record-context',{detail:{module:'portails',form:'Demandes externes'}}))")
            assert page.locator('#portalRows p').count()==0
            page.locator('#portalDossier').fill(dossier);page.locator('#portalCategory').select_option('document')
            page.locator('#portalCreate').focus();page.keyboard.press('Enter')
            page.wait_for_selector('#portalRows p')
            assert 'document' in page.locator('#portalRows').inner_text()
            if os.environ.get('DIAVICIN_AXE_PATH'):
                page.add_script_tag(path=os.environ['DIAVICIN_AXE_PATH'])
                violations=page.evaluate("async()=> (await axe.run(document.querySelector('#portalPanel'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)")
                assert not violations,violations
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.evaluate("window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:null}))")
            assert page.locator('#portalRows p').count()==0
            assert page.locator('#portalCreate').is_disabled()
            print(f'{width}px : dossier, demande clavier simulée, purge et axe OK')
            page.close()
        browser.close()
finally:srv.shutdown()
