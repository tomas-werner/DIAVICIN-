import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('bireports.js').DIAVICIN_BIREPORTS;const b=p.build([{module:'BI',form:'Rapports',record:{Source:'Ventes','Montant TTC':'100.50'}},{module:'BI',form:'Rapports',record:{}},{module:'Finance',form:'Factures',record:{'Montant TTC':50,Statut:'Annulé'}}]);a.strictEqual(b.rapports,2);a.strictEqual(b.incomplets,1);a.strictEqual(b.ttcCents,10050);a.strictEqual(b.auto,0);
console.log('bireports122 OK');
