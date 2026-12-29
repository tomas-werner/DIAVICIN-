import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/projecttree.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_PROJECTTREE;
const r=api.build([
 {module:'projets',form:'Programmes',record:{Statut:'Validé',Programme:'P1'}},
 {module:'projets',form:'Lots',record:{Statut:'En cours',Programme:'P1',Bâtiment:'A',Étage:'1',Lot:'L1'}},
 {module:'projets',form:'Lots',record:{Statut:'Validé',Programme:'P1',Bâtiment:'A',Étage:'1',Lot:'L2'}},
 {module:'projets',form:'Lots',record:{Statut:'En cours',Lot:'L9'}},
 {module:'chantier',form:'Réserves',record:{Statut:'En cours',Programme:'P1'}},
 {module:'projets',form:'Lots',record:{Statut:'Annulé',Lot:'LX'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours'}}
]);
assert.strictEqual(r.lignes,5);assert.strictEqual(r.programmes,1);
assert.strictEqual(r.batiments,1);assert.strictEqual(r.etages,1);assert.strictEqual(r.lots,3);
assert.strictEqual(r.orphelins,1);assert.strictEqual(r.ouvertes,3);
assert.strictEqual(r.reservesOuvertes,1);assert.strictEqual(r.clotures,2);
assert.strictEqual(r.bloqueurs,5);assert.strictEqual(r.pretCloture,false);
console.log('DIAVICIN Projets — arborescence et bloqueurs de clôture OK');
