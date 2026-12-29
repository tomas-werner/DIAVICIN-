import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/hseactions.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_HSEACTIONS;
const r=api.build([
 {module:'qualite',form:'Non-conformités',record:{Statut:'En cours',Gravité:'Critique',Échéance:'2026-12-28',Responsable:'HSE'}},
 {module:'qualite',form:'Permis de travail',record:{Statut:'En cours',Échéance:'2026-12-27'}},
 {module:'qualite',form:'Accidents & incidents',record:{Statut:'Clôturé',Gravité:'Majeure',Responsable:'HSE'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours'}}
],'2026-12-29');
assert.strictEqual(r.actions,3);assert.strictEqual(r.ouvertes,2);assert.strictEqual(r.enRetard,2);
assert.strictEqual(r.critiques,2);assert.strictEqual(r.sansResponsable,1);
assert.strictEqual(r.permis,1);assert.strictEqual(r.permisExpires,1);assert.strictEqual(r.accidents,1);
console.log('DIAVICIN Qualité HSE — actions correctives et permis OK');
