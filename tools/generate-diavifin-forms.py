#!/usr/bin/env python3
"""Copie adaptée du contrat DIAVIFIN 115 formulaires / 1645 champs vers DIAVICIN.
Contrat uniquement : aucune donnée métier, aucun secret. Usage: chunk 1..4
"""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parents[1]
src = root.parents[1] / "diavifin-deploy/repo/integrations/neutral/v5_rc022_forms/01_CONTRAT_FORMULAIRES.json"
data = json.loads(src.read_text(encoding="utf-8"))
forms = data["forms"]
assert len(forms) == 115 and sum(len(f["fields"]) for f in forms) == 1645
chunks = {1: ("01","02","03","04","05"), 2: ("06","07","08","09","10"),
          3: ("11","12","13","14","15"), 4: ("16","17","18","19","20")}
n = int(sys.argv[1]); fams = chunks[n]
sel = [f for f in forms if f["family"] in fams]
def field(x):
    return [x["key"], x["label"], x["sql_field"], x["sql_type"], int(x["sql_not_null"]),
            int(x["seed_missing"]), x["expected_input_type"], int(x["expected_required"]),
            int(x["expected_readonly"]), x["expected_order"], x["expected_display_mode"],
            int(x["historical_http_read_column"]), int(x["v5_draft_create_column"])]
rows = [[f["form_code"], f["label"], f["family"], f["sql_form"], int(f["seed_missing"]),
         [field(x) for x in sorted(f["fields"], key=lambda x: x["expected_order"])]] for f in sel]
body = json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
out = root / f"public/diavifin-forms-{n}.js"
out.write_text(
    f"// DIAVICIN lot {96+n} — formulaires DIAVIFIN copiés/adaptés, familles {'-'.join(fams)}, contrat sans données ni secrets.\n"
    "window.DIAVICIN_DIAVIFIN_FORMS=(window.DIAVICIN_DIAVIFIN_FORMS||[]).concat(" + body + ");\n",
    encoding="utf-8")
print(n, len(sel), sum(len(f["fields"]) for f in sel), out.stat().st_size)
