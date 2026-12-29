import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/bankimport.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_BANKIMPORT;
const r=api.build([
 {module:'banque',form:'Relevés',record:{Statut:'En cours',Compte:'C1',Date:'2026-12-28',Référence:'R1','Crédit MAD':'1000,50'}},
 {module:'banque',form:'Relevés',record:{Statut:'En cours',Compte:'C1',Date:'2026-12-28',Référence:'R1','Crédit MAD':'1000,50'}},
 {module:'banque',form:'Rapprochements',record:{Statut:'Validé',Compte:'C1',Date:'2026-12-28',Référence:'R2','Débit MAD':'250,25',Rapprochement:'Rapproché'}},
 {module:'banque',form:'Relevés',record:{Statut:'Annulé',Compte:'C1',Date:'2026-12-28',Référence:'R3','Crédit MAD':'999'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours'}}
]);
assert.strictEqual(r.lignes,3);assert.strictEqual(r.doublons,1);
assert.strictEqual(r.nonRapprochees,2);
assert.strictEqual(r.debitCents,25025);assert.strictEqual(r.creditCents,200100);
assert.strictEqual(r.soldeCents,175075);
console.log('DIAVICIN Banque — relevés, doublons, non rapprochées OK');
