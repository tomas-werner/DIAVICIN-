import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
for(const f of ['kpidict.js','kpiforms.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);
const D=ctx.window.DIAVICIN_KPIDICT.dictionary(),F=ctx.window.DIAVICIN_KPIFORMS,pct=D.find(k=>k.typeCalcul==='percent');
const measures=[{code:pct.code,periode:'2026-12',a:90,b:100,source:'=danger'},{code:pct.code,periode:'2026-11',a:80,b:100,source:'Source'}];
const row=F.build(measures).rows.find(r=>r.code===pct.code);a.strictEqual(row.result,90);a.strictEqual(row.previous,80);a.strictEqual(row.variation,10);a.strictEqual(row.measures,2);
const csv=F.csv(measures);a.ok(csv.includes('Formule'));a.ok(csv.includes('Justification'));a.ok(csv.includes("'=danger"));a.strictEqual(csv.split('\n').length,193);
a.strictEqual(F.build([]).auto,0);
console.log('kpihistory142 OK');
