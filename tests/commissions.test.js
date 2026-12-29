import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/commissions.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_COMMISSIONS;
const r=C.build([{form:'Encaissements',record:{Statut:'Validé',Responsable:'Sara','Montant TTC':'200000'}},{form:'Encaissements',record:{Statut:'Brouillon',Responsable:'Sara','Montant TTC':'999'}}],2);
assert.strictEqual(r.encaisseCents,20000000);assert.strictEqual(r.commissionCents,400000);
assert.strictEqual(C.build([],0).commissionCents,0);
console.log('DIAVICIN Commissions sur encaissé paramétrées OK');
