"""Recette Chromium locale : API fictive, aucun service distant."""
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
user={"role":"admin","product":"business","companyId":"11111111-1111-4111-8111-111111111111","userId":"22222222-2222-4222-8222-222222222222","permissions":["read","create"]}
try:
    with sync_playwright() as p:
        opts={"args":["--no-sandbox"]}
        if os.environ.get('CHROMIUM_EXECUTABLE'):opts['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
        browser=p.chromium.launch(**opts)
        for width in (320,390,1440):
            page=browser.new_page(viewport={"width":width,"height":900},locale='fr-FR')
            page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='networkidle')
            rows=[]
            doc='33333333-3333-4333-8333-333333333333'
            def api(route):
                req=route.request
                if '/api/auth/me' in req.url: body={"ok":True,"user":user}
                elif '/api/hr-dossiers?kind=employee' in req.url:
                    body={"ok":True,"durable":True,"synthetic":True,"readOnly":True,"rows":[{"data":{"ref":"FICTIF-01"},"status":"Brouillon","version":1}]}
                elif '/api/ops03?kind=classification' in req.url:
                    if req.method=='POST':
                        assert req.post_data_json['documentId']==doc
                        rows.append({"status":"Brouillon"})
                    body={"ok":True,"durable":True,"operationPerformed":False,"signaturePerformed":False,"rows":rows,"scopes":[{"document_id":doc,"document_version":1}]}
                else: body={"ok":False}
                route.fulfill(status=200 if body['ok'] else 503,content_type='application/json',body=json.dumps(body))
            page.route('**/api/**',api)
            page.evaluate("(u)=>window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:u}))",user)
            def context(module,form):
                page.evaluate("(x)=>window.dispatchEvent(new CustomEvent('diavicin:record-context',{detail:x}))",{"module":module,"form":form})
            context('rh','Employés')
            page.locator('#hrDossierPanel summary').click()
            page.locator('#hrDossierLoad').focus();page.keyboard.press('Enter')
            page.wait_for_selector('#hrDossierRows p')
            assert 'FICTIF-01' in page.locator('#hrDossierRows').inner_text()
            if os.environ.get('DIAVICIN_AXE_PATH'):
                page.add_script_tag(path=os.environ['DIAVICIN_AXE_PATH'])
                assert not page.evaluate("async()=> (await axe.run(document.querySelector('#hrDossierPanel'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)")
            context('ged','Classement GED')
            page.locator('#ops03Panel summary').click()
            page.locator('#ops03Load').focus();page.keyboard.press('Enter')
            page.wait_for_selector('#ops03Scope option',state='attached')
            page.locator('#ops03Create').focus();page.keyboard.press('Enter')
            page.wait_for_selector('#ops03Rows p')
            assert 'Brouillon' in page.locator('#ops03Rows').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if os.environ.get('DIAVICIN_AXE_PATH'):
                assert not page.evaluate("async()=> (await axe.run(document.querySelector('#ops03Panel'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)")
            page.evaluate("window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:null}))")
            assert page.locator('#ops03Rows p').count()==0
            assert page.locator('#ops03Create').is_disabled()
            assert page.locator('#hrDossierRows p').count()==0
            print(f'{width}px : RH + GED, clavier, purge, axe OK')
            page.close()
        browser.close()
finally: server.shutdown()
