import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/kanban.js',import.meta.url),'utf8'),ctx);
const K=ctx.window.DIAVICIN_KANBAN;
const b=K.board([
 {module:'finance',form:'Appels',record:{Référence:'A1',Statut:'Brouillon','Montant TTC':'100,50','Échéance':'2027-01-10'}},
 {module:'vefa',form:'Contrats',record:{Référence:'V1',Statut:'Validé','Montant TTC':'200'}},
 {module:'rh',form:'Paie',record:{Référence:'P1',Statut:'Brouillon','Montant TTC':'50','Échéance':'2027-01-02'}}],
 ['Brouillon','Validé','Clôturé']);
assert.equal(b.total,3);
assert.equal(b.columns[0].cards[0].reference,'P1');
assert.equal(b.columns[0].ttcCents,15050);
assert.equal(b.columns[2].cards.length,0);
console.log('DIAVICIN kanban OK');
