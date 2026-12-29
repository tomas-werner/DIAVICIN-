import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL("../public/budgetbuilder.js",import.meta.url),"utf8"),ctx);const m=ctx.window.DIAVICIN_BUDGETBUILDER;
const d=m.distribute(10001,[1,1,1]);a.strictEqual(d.reduce((s,x)=>s+x,0),10001);a.strictEqual(d[2],3335);
const mo=m.monthly(120000);a.strictEqual(mo.length,12);a.strictEqual(mo.reduce((s,x)=>s+x,0),120000);
const c=m.consolidate([{axe:"A",montantCents:100},{axe:"A",montantCents:50},{montantCents:25}]);
a.strictEqual(c.axes.A,150);a.strictEqual(c.totalCents,175);a.strictEqual(c.writePerformed,false);
console.log("budgetbuilder OK");
