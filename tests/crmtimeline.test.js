import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/crmtimeline.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_CRMTIMELINE;
const r=api.build([
 {module:'crm',form:'Prospects',record:{Statut:'En cours',Prospect:'A',Responsable:'Sara',Consentement:'Oui',Échéance:'2026-12-28'}},
 {module:'crm',form:'Visites',record:{Statut:'En cours',Prospect:'A',Activité:'Visite',Consentement:'Oui'}},
 {module:'crm',form:'Réservations',record:{Statut:'En cours',Client:'B',Échéance:'2026-12-30'}},
 {module:'crm',form:'Prospects',record:{Statut:'Annulé',Prospect:'C'}},
 {module:'stocks',form:'Articles',record:{Statut:'En cours'}}
],'2026-12-29');
assert.strictEqual(r.lignes,3);assert.strictEqual(r.dossiers,2);
assert.strictEqual(r.activites,1);assert.strictEqual(r.relancesRetard,1);
assert.strictEqual(r.sansResponsable,2);assert.strictEqual(r.consentementsManquants,1);
console.log('DIAVICIN CRM — timeline, affectation, consentements OK');
