import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL("../public/gridquery.js",import.meta.url),"utf8"),ctx);const m=ctx.window.DIAVICIN_GRIDQUERY;
a.strictEqual(m.matches("Café","contains","cafe"),true);a.strictEqual(m.matches("10","gt","2"),true);
a.strictEqual(m.matches("","empty",""),true);
const rows=[{ville:"Casa",type:"lot",montantCents:100},{ville:"Casa",type:"bureau",montantCents:50},{ville:"Rabat",type:"lot",montantCents:25}];
a.strictEqual(m.filter(rows,[{field:"ville",operator:"eq",value:"casa"},{field:"type",operator:"eq",value:"lot"}],"any").length,3);
const p=m.pivot(rows,"ville","type","montantCents");a.strictEqual(p.totalCents,175);a.strictEqual(p.rowTotals.Casa,150);
a.strictEqual(m.page(rows,0,2).items.length,2);a.strictEqual(m.page(rows,0,9999).limit,200);
console.log("gridquery OK");
