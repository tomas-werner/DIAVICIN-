import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/procurement.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_PROCUREMENT;
let r=C.build([{module:'achats',form:'Commandes fournisseurs',record:{Référence:'BC-1',Statut:'Validé',Fournisseur:'A','Montant TTC':'10000'}},{module:'stocks',form:'Réceptions',record:{Référence:'BR-1',Statut:'En cours',Fournisseur:'A','Montant TTC':'9000',Échéance:'2026-12-01'}}],'2026-12-29');assert.strictEqual(r.totalCents,1900000);assert.strictEqual(r.suppliers.A,1900000);assert.strictEqual(r.overdue,1);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN Achats / Stocks — commandes, réceptions, fournisseurs OK');
