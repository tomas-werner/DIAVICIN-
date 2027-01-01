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
            sessions=[{"jti":"fixture-current","current":True,"issued_at":"2027-01-01T08:00:00Z","last_seen":"2027-01-01T08:30:00Z"},{"jti":"fixture-other","current":False,"issued_at":"2027-01-01T07:00:00Z","last_seen":"2027-01-01T08:30:00Z"}]
            def api(route):
                req=route.request
                if '/api/auth/sessions' in req.url:
                    assert req.headers['x-diavicin-expected-identity']==user['companyId']+'|'+user['userId']
                    if req.method=='POST':
                        assert req.post_data_json=={'action':'revoke_others'}
                        sessions[:]=sessions[:1]
                    body={"ok":True,"durable":True,"sessions":sessions,"truncated":False}
                else: body={"ok":False}
                route.fulfill(status=200 if body['ok'] else 503,content_type='application/json',body=json.dumps(body))
            page.route('**/api/**',api)
            page.evaluate("(u)=>window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:u}))",user)
            if not page.locator('#navPanel').evaluate('(e)=>e.open'):
                page.locator('#navPanel > summary').click()
            page.locator('#personalSessions summary').click()
            page.locator('#personalSessionsLoad').focus();page.keyboard.press('Enter')
            page.wait_for_selector('#personalSessionsRows li:nth-child(2)')
            if os.environ.get('DIAVICIN_AXE_PATH'):
                page.add_script_tag(path=os.environ['DIAVICIN_AXE_PATH'])
                assert not page.evaluate("async()=> (await axe.run(document.querySelector('#personalSessions'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)")
            page.once('dialog',lambda d:d.accept())
            page.locator('#personalSessionsRevoke').focus();page.keyboard.press('Enter')
            page.wait_for_function("document.querySelectorAll('#personalSessionsRows li').length===1")
            assert page.locator('#personalSessionsRevoke').is_disabled()
            assert 'Cette session' in page.locator('#personalSessionsRows').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.evaluate("window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:null}))")
            assert page.locator('#personalSessions').is_hidden()
            assert page.locator('#personalSessionsRows li').count()==0
            print(f'{width}px : sessions personnelles, clavier, révocation simulée, purge, axe OK')
            page.close()
        browser.close()
finally: server.shutdown()
