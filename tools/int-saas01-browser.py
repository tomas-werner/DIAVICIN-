"""Recette Chromium locale : SaaS fictif, aucun service distant."""
import functools
import http.server
import json
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*_): pass
    def do_GET(self):
        if self.path.startswith('/api/'):
            self.send_response(503);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(b'{"ok":false}')
        else: super().do_GET()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root/'public')))
threading.Thread(target=server.serve_forever,daemon=True).start()
user={"role":"admin","product":"saas","companyId":"11111111-1111-4111-8111-111111111111","userId":"22222222-2222-4222-8222-222222222222","permissions":["read","create"]}
try:
    with sync_playwright() as p:
        opts={"args":["--no-sandbox"]}
        if os.environ.get('CHROMIUM_EXECUTABLE'):opts['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
        browser=p.chromium.launch(**opts)
        for width in (320,390,1440):
            page=browser.new_page(viewport={"width":width,"height":900},locale='fr-FR')
            page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='networkidle')
            rows=[]
            def api(route):
                req=route.request
                if '/api/auth/me' in req.url: body={"ok":True,"user":user}
                elif '/api/saas?view=plans' in req.url:
                    assert req.headers['x-diavicin-expected-identity']==user['companyId']+'|'+user['userId']
                    if req.method=='POST':
                        assert req.post_data_json['data']=={'code':'FICTIF-PLAN','seat_limit':10}
                        rows.append({'id':'fixture','code':'FICTIF-PLAN','seat_limit':10,'price_cents':0})
                        body={'ok':True,'durable':True,'simulation':True,'billed':False,'provisioned':False,'record':rows[0]}
                    else: body={'ok':True,'durable':True,'simulation':True,'billed':False,'provisioned':False,'rows':rows}
                else: body={'ok':False}
                route.fulfill(status=200 if body['ok'] else 503,content_type='application/json',body=json.dumps(body))
            page.route('**/api/**',api)
            page.evaluate("(u)=>{window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:u}));window.dispatchEvent(new CustomEvent('diavicin:record-context',{detail:{module:'saas',form:'Plans & licences'}}));}",user)
            page.locator('#saasPanel summary').click()
            page.locator('#saasFields [data-key="code"]').fill('FICTIF-PLAN');page.locator('#saasFields [data-key="seat_limit"]').fill('10')
            page.locator('#saasCreate').focus();page.keyboard.press('Enter')
            page.wait_for_selector('#saasRows p')
            assert 'FICTIF-PLAN' in page.locator('#saasRows').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if os.environ.get('DIAVICIN_AXE_PATH'):
                page.add_script_tag(path=os.environ['DIAVICIN_AXE_PATH'])
                violations=page.evaluate("async()=> (await axe.run(document.querySelector('#saasPanel'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)")
                assert not violations,violations
            page.evaluate("window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:null}))")
            assert page.locator('#saasRows p').count()==0
            assert page.locator('#saasCreate').is_disabled()
            print(f'{width}px : création clavier simulée, purge et axe OK')
            page.close()
        browser.close()
finally: server.shutdown()
