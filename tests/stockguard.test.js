import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/stockguard.js',import.meta.url),'utf8'),ctx);
const S=ctx.window.DIAVICIN_STOCKGUARD;
let r=S.build([
 {module:'crm',form:'Réservations',record:{Référence:'RES-1',Libellé:'A',Statut:'Validé',Lot:'A-12','Titre foncier':'TF 123'}},
 {module:'ventes',form:'VEFA & jalons',record:{Référence:'VEFA-1',Libellé:'B',Statut:'En cours',Lot:'a-12','Titre foncier':'tf 123'}},
 {module:'crm',form:'Réservations',record:{Référence:'RES-2',Libellé:'C',Statut:'Annulé',Lot:'A-12'}},
 {module:'stock',form:'Options & réservations',record:{Référence:'OPT-1',Libellé:'D',Statut:'Brouillon'}},
 {module:'achats',form:'Commandes',record:{Référence:'CMD-1',Statut:'Validé',Lot:'A-12'}}]);
assert.strictEqual(r.conflictCount,1);assert.strictEqual(r.conflicts[0].rows.length,2);
assert.strictEqual(r.scanned,3);assert.strictEqual(r.ignoredNoKey,1);
r=S.build([]);assert.strictEqual(r.conflictCount,0);
console.log('DIAVICIN anti double-vente OK');
