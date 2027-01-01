"""Recette locale UX-P1, aucune donnée ni authentification réelle.
Prérequis gratuits : Python Playwright + Chromium installé. Aucun appel réseau distant.
Usage : python tools/ux-p1-browser-audit.py [dossier-captures]
CHROMIUM_EXECUTABLE facultatif si navigateur système ; sinon navigateur Playwright.
DIAVICIN_AXE_PATH facultatif : chemin local axe.min.js, aucun appel distant.
"""
import functools
import http.server
import json
import os
from pathlib import Path
import sys
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1] if len(sys.argv) > 1 else "ux-p1-captures")
output.mkdir(parents=True, exist_ok=True)

class LocalHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
    def do_GET(self):
        if self.path.startswith("/api/"):
            self.send_response(503)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"ok":false,"configured":false,"authenticated":false,"productionAuthorized":false}')
        else:
            super().do_GET()

server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(LocalHandler, directory=str(root / "public"))
)
threading.Thread(target=server.serve_forever, daemon=True).start()

MEASURE = """() => {
 const q=s=>document.querySelector(s), css=e=>getComputedStyle(e);
 const rgb=s=>s.match(/[\\d.]+/g).slice(0,3).map(Number);
 const hex=s=>'#'+rgb(s).map(x=>x.toString(16).padStart(2,'0')).join('');
 const ex=q('tr.example'), input=q('#search'), t=q('#rows').closest('table');
 const ratio=window.DIAVICIN_UXP1.contrast;
 return {viewport:innerWidth, documentWidth:document.documentElement.scrollWidth,
   groups:q('#nav').querySelectorAll('.navgroup').length,
   modules:q('#nav').querySelectorAll('button[data-id]').length,
   visibleModules:[...q('#nav').querySelectorAll('button[data-id]')].filter(e=>e.getClientRects().length).length,
   exampleContrast:ratio(hex(css(ex).color),hex(css(ex).backgroundColor)),
   borderContrast:ratio(hex(css(input).borderTopColor),hex(css(input).backgroundColor)),
   tableMinWidth:css(t).minWidth, tableWidth:t.getBoundingClientRect().width, tableWrapper:t.parentElement.clientWidth,
   primaryBeforeSecondary:q('#entryCard').compareDocumentPosition(q('#workspaceDetails'))&Node.DOCUMENT_POSITION_FOLLOWING};
}"""

try:
    with sync_playwright() as p:
        opts = {"args": ["--no-sandbox"]}
        if os.environ.get("CHROMIUM_EXECUTABLE"):
            opts["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
        browser = p.chromium.launch(**opts)
        for width, height, name in [(1440,900,"desktop"), (390,844,"mobile"), (320,800,"small")]:
            page = browser.new_page(viewport={"width":width,"height":height}, locale="fr-FR")
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{server.server_port}/", wait_until="networkidle")
            page.wait_for_selector("#rows tr.example")
            m = page.evaluate(MEASURE)
            assert m["groups"] == 10 and m["modules"] == 29, m
            assert m["exampleContrast"] >= 4.5 and m["borderContrast"] >= 3, m
            assert m["documentWidth"] <= width and m["tableWidth"] <= m["tableWrapper"] + 1, m
            assert m["tableMinWidth"] == "0px" and m["primaryBeforeSecondary"], m
            axe_path = os.environ.get("DIAVICIN_AXE_PATH")
            if axe_path:
                page.add_script_tag(path=axe_path)
                m["axePage"] = page.evaluate("""async () => (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))""")
            page.screenshot(path=str(output / (name + ".png")))
            if width <= 820:
                page.locator("#navPanel > summary").click()
                assert page.locator("#navPanel").get_attribute("open") is not None
                page.locator("#search").fill("imm-10")
                assert page.locator("#nav button[data-id='ventes']").count() == 1
                page.locator("#nav button[data-id='ventes']").click()
                assert page.locator("#navPanel").get_attribute("open") is None
            page.locator("#newBtn").click()
            page.wait_for_selector("#dlg[open]")
            assert page.locator("#fields fieldset").count() == 9
            assert page.locator("#fields input[required]").count() == 2
            m["dialog"] = page.evaluate("""() => {
              const d=document.querySelector('#dlg'), f=document.querySelector('#fields'), b=document.querySelector('#saveBtn').getBoundingClientRect();
              return {fields:f.querySelectorAll('input,select,textarea').length, blocks:f.querySelectorAll('fieldset').length,
                      scrollHeight:f.scrollHeight, clientHeight:f.clientHeight, saveVisible:b.top>=0&&b.bottom<=innerHeight,
                      dialogWidth:d.getBoundingClientRect().width};
            }""")
            assert m["dialog"]["saveVisible"], m
            if axe_path:
                m["axeDialog"] = page.evaluate("""async () => (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))""")
            page.screenshot(path=str(output / (name + "-dialog.png")))
            page.locator('#entryForm button[value="cancel"]').click()
            assert not page.locator("#dlg").is_visible()
            assert page.locator("#rows tr.example").count() == 1
            assert not errors, errors
            if axe_path:
                assert not m["axePage"] and not m["axeDialog"], m
            print(json.dumps(m,ensure_ascii=False))
            page.close()
        browser.close()
finally:
    server.shutdown()
