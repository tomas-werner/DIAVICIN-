import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/search.js',import.meta.url),'utf8'),ctx);
const S=ctx.window.DIAVICIN_SEARCH;
const entries=[
 {module:'ventes',form:'Réservations',record:{Référence:'RES-001',Libellé:'Réservation lot A12',Responsable:'Sara',Statut:'Validé',Date:'2026-12-01','Montant TTC':'500000'}},
 {module:'chantier',form:'Situations',record:{Référence:'SIT-9',Libellé:'Situation travaux',Responsable:'Omar',Statut:'Brouillon'}},
 {module:'crm',form:'Prospects',record:{Référence:'PRO-2',Libellé:'Prospect réservation',Responsable:'Sara',Statut:'En cours'}}];
let r=S.search(entries,'reservation'); // sans accent
assert.strictEqual(r.total,2);assert.strictEqual(r.results[0].reference,'RES-001');
r=S.search(entries,'RES-001');assert.strictEqual(r.results[0].score>=100,true);
r=S.search(entries,'sara validé');assert.strictEqual(r.total,1);
r=S.search(entries,'introuvable');assert.strictEqual(r.total,0);
r=S.search(entries,'');assert.strictEqual(r.total,0);
r=S.search([],'x');assert.strictEqual(r.total,0);
console.log('DIAVICIN recherche globale OK');
