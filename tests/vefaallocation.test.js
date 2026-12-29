import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/vefaallocation.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_VEFAALLOCATION;
const r=api.build([
 {module:'ventes',form:'VEFA & jalons',record:{Dossier:'A','Prix de vente MAD':1000000,'Montant appelé':300000,'Montant payé':250000,'Montant séquestre':50000}},
 {module:'ventes',form:'Appels de fonds',record:{Dossier:'A','Prix de vente MAD':1000000,'Montant appelé':100000,'Montant payé':50000}},
 {module:'ventes',form:'Livraisons',record:{Dossier:'B','Prix de vente MAD':500000,'Montant payé':550000}}
]);
assert.strictEqual(r.dossiers,2);assert.strictEqual(r.contratCents,150000000);
assert.strictEqual(r.appeleCents,40000000);assert.strictEqual(r.payeCents,85000000);
assert.strictEqual(r.sequestreCents,5000000);assert.strictEqual(r.soldeCents,70000000);
assert.strictEqual(r.impayeCents,10000000);assert.strictEqual(r.tropPercuCents,5000000);
console.log('DIAVICIN VEFA — allocation paiements et séquestre OK');
