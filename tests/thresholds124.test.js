import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('thresholds.js').DIAVICIN_THRESHOLDS;const b=p.build([{record:{Statut:'Soumis','Montant TTC':50000,Créateur:'A',Responsable:'A'}},{record:{Statut:'Soumis','Montant TTC':2000000}},{record:{Statut:'Brouillon','Montant TTC':9999999}}]);a.strictEqual(b.aApprouver,2);a.strictEqual(b.niveau3,1);a.strictEqual(b.autoValidation,1);a.strictEqual(b.auto,0);
console.log('thresholds124 OK');
