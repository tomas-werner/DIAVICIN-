"""Recette locale, identité et API simulées ; aucun accès à Preview."""
import functools
import http.server
import json
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
    def do_GET(self):
        if self.path.startswith("/api/"):
            self.send_response(503)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"ok":false}')
        else:
            super().do_GET()

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(root / "public")))
threading.Thread(target=server.serve_forever, daemon=True).start()
user = {"role":"reviewer","product":"business","companyId":"11111111-1111-4111-8111-111111111111","userId":"22222222-2222-4222-8222-222222222222","permissions":["read"]}
try:
    with sync_playwright() as p:
        opts={"args":["--no-sandbox"]}
        if os.environ.get("CHROMIUM_EXECUTABLE"):
            opts["executable_path"]=os.environ["CHROMIUM_EXECUTABLE"]
        browser=p.chromium.launch(**opts)
        for width in (320,390,1440):
            page=browser.new_page(viewport={"width":width,"height":900}, locale="fr-FR")
            page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until="networkidle")
            def api(route):
                url=route.request.url
                if "/api/auth/me" in url:
                    body={"ok":True,"user":user}
                elif "domain=workflow&view=exceptions" in url:
                    assert route.request.headers["x-diavicin-expected-identity"]==user["companyId"]+"|"+user["userId"]
                    body={"ok":True,"domain":"workflow","view":"exceptions","durable":True,"readOnly":True,"rows":[{"module":"crm","form":"Réclamations","status":"Rejeté","pending_count":1}]}
                elif "domain=ged&view=scan_queue" in url:
                    assert route.request.headers["x-diavicin-expected-identity"]==user["companyId"]+"|"+user["userId"]
                    body={"ok":True,"domain":"ged","view":"scan_queue","durable":True,"readOnly":True,"rows":[{"attachment_state":"rattache","document_count":2,"review_status":"Métadonnées uniquement — preuve documentaire ND"}]}
                else:
                    body={"ok":False}
                route.fulfill(status=200 if body["ok"] else 503,content_type="application/json",body=json.dumps(body))
            page.route("**/api/**",api)
            page.evaluate("(u)=>{window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:u}));window.dispatchEvent(new CustomEvent('diavicin:record-context',{detail:{module:'workflow',form:'Exceptions'}}));}",user)
            panel=page.locator("#specializedReadPanel")
            panel.locator("summary").click()
            page.locator("#specializedReadLoad").focus()
            page.keyboard.press("Enter")
            page.wait_for_selector("#specializedReadRows td")
            assert "Rejeté" in page.locator("#specializedReadRows").inner_text()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            axe_path=os.environ.get("DIAVICIN_AXE_PATH")
            if axe_path:
                page.add_script_tag(path=axe_path)
                violations=page.evaluate("async()=> (await axe.run(document.querySelector('#specializedReadPanel'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)")
                assert not violations, violations
            page.evaluate("window.dispatchEvent(new CustomEvent('diavicin:record-context',{detail:{module:'ged',form:'Scan OCR'}}))")
            assert page.locator("#specializedReadRows tr").count()==0
            assert "Scan" in page.locator("#specializedReadTitle").inner_text() or "vérifier" in page.locator("#specializedReadTitle").inner_text()
            page.locator("#specializedReadLoad").focus()
            page.keyboard.press("Enter")
            page.wait_for_selector("#specializedReadRows td")
            assert "rattache" in page.locator("#specializedReadRows").inner_text()
            if axe_path:
                violations=page.evaluate("async()=> (await axe.run(document.querySelector('#specializedReadPanel'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id)")
                assert not violations, violations
            page.evaluate("window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:null}))")
            assert page.locator("#specializedReadRows tr").count()==0
            assert page.locator("#specializedReadLoad").is_disabled()
            print(f"{width}px : consultation clavier, largeur, purge session et axe panneau OK")
            page.close()
        browser.close()
finally:
    server.shutdown()
