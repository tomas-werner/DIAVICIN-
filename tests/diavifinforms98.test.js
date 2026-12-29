import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{}};vm.createContext(ctx);
for(const f of ["diavifin-forms-1.js","diavifin-forms-2.js","diavifinforms.js"])vm.runInContext(fs.readFileSync(new URL("../public/"+f,import.meta.url),"utf8"),ctx);
const m=ctx.window.DIAVICIN_DIAVIFIN;const s=m.summary();
a.strictEqual(s.formulaires,54);a.strictEqual(s.champs,750);a.strictEqual(s.familles,10);
a.strictEqual(new Set(m.forms().map(f=>f.code)).size,54);
a.ok(m.get("treasury.bank_account"));a.ok(m.get("operations.sales_detail"));
console.log("diavifinforms98 OK cumul 54/750");
