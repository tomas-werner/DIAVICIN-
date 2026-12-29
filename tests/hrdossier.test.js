import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/hrdossier.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_HRDOSSIER;
const r=api.build([
 {module:'rh',form:'Employés',record:{Statut:'Validé',Employé:'A',Poste:'Comptable',Manager:'Directeur financier',Pièces:'complet','Fin de contrat':'2027-01-15'}},
 {module:'rh',form:'Employés',record:{Statut:'Validé',Employé:'B',Poste:'Commercial',Manager:'Directeur commercial'}},
 {module:'rh',form:'Employés',record:{Statut:'Validé',Employé:'C',Poste:'Directeur général',Pièces:'complet'}},
 {module:'rh',form:'Employés',record:{Statut:'Annulé',Employé:'D',Poste:'X'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours',Libellé:'Prospect'}}
],'2026-12-29');
assert.strictEqual(r.effectif,3);assert.strictEqual(r.managers,2);assert.strictEqual(r.postes,3);
assert.strictEqual(r.sansManager,0);assert.strictEqual(r.incomplets,1);assert.strictEqual(r.contratsEcheance,1);
console.log('DIAVICIN RH — dossier employé et organigramme OK');
