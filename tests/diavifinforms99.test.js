import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{}};vm.createContext(ctx);
for(const f of ["diavifin-forms-1.js","diavifin-forms-2.js","diavifin-forms-3.js","diavifinforms.js"])vm.runInContext(fs.readFileSync(new URL("../public/"+f,import.meta.url),"utf8"),ctx);
const m=ctx.window.DIAVICIN_DIAVIFIN;const s=m.summary();
a.strictEqual(s.formulaires,71);a.strictEqual(s.champs,1028);a.strictEqual(s.familles,15);
a.strictEqual(new Set(m.forms().map(f=>f.code)).size,71);
a.ok(m.get("tax.obligation"));a.ok(m.get("strategy.objective"));
console.log("diavifinforms99 OK cumul 71/1028");
