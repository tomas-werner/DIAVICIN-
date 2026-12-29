import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL("../public/matching.js",import.meta.url),"utf8"),ctx);const m=ctx.window.DIAVICIN_MATCHING;
const p=m.propose([{id:"a",montant:100,ref:"R1"},{id:"b",montant:50}],[{id:"x",montant:-100,ref:"R1"},{id:"y",montant:-50},{id:"z",montant:-50}]);
a.strictEqual(p.pairs.length,1);a.strictEqual(p.pairs[0].evidence,"reference+montant");a.strictEqual(p.ambiguous.length,1);a.strictEqual(p.writePerformed,false);
const q=m.partial(120,[{id:"x",montant:100},{id:"y",montant:50}]);a.strictEqual(q.allocations[1].montantCents,2000);a.strictEqual(q.resteCents,0);
console.log("matching OK");
