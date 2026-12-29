import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL("../public/finratios.js",import.meta.url),"utf8"),ctx);const m=ctx.window.DIAVICIN_FINRATIOS;
const out=m.build([{record:{"Résultat net":"100","Capitaux propres":"500","Total actif":"1000","Chiffre d'affaires":"2000"}}]);
a.strictEqual(out.roe,20);a.strictEqual(out.roa,10);a.strictEqual(out.margeNette,5);a.strictEqual(out.indisponibles,4);
const vide=m.build([]);a.strictEqual(vide.roe,null);a.strictEqual(vide.calcules,0);
console.log("finratios OK");
