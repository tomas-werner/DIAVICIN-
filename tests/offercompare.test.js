import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/offercompare.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_OFFERCOMPARE;
const r=api.build([{module:'Achats',form:'Appels offres',record:{Fournisseur:'A','Montant TTC':120000,Budget:150000}},{module:'Achats',form:'Devis',record:{Fournisseur:'B','Montant TTC':100000}}]);assert.strictEqual(r.offres,2);assert.strictEqual(r.fournisseurs,2);assert.strictEqual(r.moinsDisanteCents,10000000);assert.strictEqual(r.ecartCents,2000000);assert.strictEqual(r.resteBudgetCents,5000000);
console.log('DIAVICIN Achats — comparatif des offres et budget OK');
