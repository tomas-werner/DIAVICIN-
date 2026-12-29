import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/budgetprog.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_BUDGETPROG.build([
{form:'Budget programme',record:{Statut:'Validé','Montant TTC':'1000000'}},
{form:'Commandes',record:{Statut:'Validé','Montant TTC':'400000'}},
{form:'Situations travaux',record:{Statut:'Validé','Montant TTC':'300000'}},
{form:'Paiements',record:{Statut:'Validé','Montant TTC':'250000'}}]);
assert.strictEqual(r.budgetTotalCents,100000000);assert.strictEqual(r.resteEngagerCents,60000000);assert.strictEqual(r.restePayerCents,5000000);assert.strictEqual(r.tauxEngage,40);
console.log('DIAVICIN Budget programme initial/engagé/facturé/payé OK');
