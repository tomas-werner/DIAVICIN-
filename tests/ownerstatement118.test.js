import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('ownerstatement.js').DIAVICIN_OWNERSTATEMENT;const x=p.statement({'Loyer encaissé':'5000',Charges:'300','Honoraires %':'10'});a.strictEqual(x.honorairesCents,50000);a.strictEqual(x.netCents,420000);const b=p.build([{module:'Locatif',form:'Baux',record:{'Loyer mensuel':'1000',Statut:'Impayé'}}]);a.strictEqual(b.impayes,1);a.strictEqual(b.auto,0);
console.log('ownerstatement118 OK');
