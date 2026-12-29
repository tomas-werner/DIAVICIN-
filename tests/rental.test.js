import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/rental.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_RENTAL;
let r=C.build([{module:'locatif',form:'Baux',record:{Référence:'B-1',Statut:'Validé','Loyer mensuel':'5000','Dépôt garantie':'10000'}},{module:'syndic',form:'Charges copropriété',record:{Référence:'S-1',Statut:'En cours','Montant TTC':'1200',Échéance:'2026-12-01'}}],'2026-12-29');assert.strictEqual(r.rentCents,500000);assert.strictEqual(r.depositCents,1000000);assert.strictEqual(r.overdue,1);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN Locatif / Syndic — loyers, dépôts, impayés, charges OK');
