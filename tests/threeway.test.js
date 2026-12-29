import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/threeway.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_THREEWAY.build([
{form:'Commandes fournisseurs',record:{Référence:'CMD1',Statut:'Validé','Montant TTC':'50000'}},
{form:'Réceptions',record:{'Référence commande':'CMD1',Statut:'Validé','Montant TTC':'50000'}},
{form:'Factures fournisseurs',record:{'Référence commande':'CMD1',Statut:'Validé','Montant TTC':'51000'}}]);
assert.strictEqual(r.total,1);assert.strictEqual(r.conformes,0);assert.strictEqual(r.rows[0].ecartCents,100000);
console.log('DIAVICIN Rapprochement 3-way achats OK');
