import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/crm.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_CRM;
let r=C.build([
 {module:'crm',form:'Prospects',record:{Référence:'P-1',Statut:'En cours',Source:'Salon','Budget déclaré':'1000000',Échéance:'2026-12-01'}},
 {module:'crm',form:'Prospects',record:{Référence:'P-2',Statut:'En cours',Source:'Salon'}},
 {module:'crm',form:'Réservations',record:{Référence:'R-1',Statut:'Validé','Montant TTC':'1200000'}},
 {module:'crm',form:'Prospects',record:{Référence:'P-3',Statut:'Annulé'}}],'2026-12-29');
assert.strictEqual(r.stages.Prospects,2);assert.strictEqual(r.stages.Réservations,1);
assert.strictEqual(r.conversionPct,50);assert.strictEqual(r.overdue,1);assert.strictEqual(r.sources.Salon,2);
r=C.build([]);assert.strictEqual(r.conversionPct,null);
console.log('DIAVICIN pipeline CRM OK');
