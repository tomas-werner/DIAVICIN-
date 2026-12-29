import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/auxanalytic.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_AUXANALYTIC;
const r=api.build([
 {module:'compta',form:'Écritures',record:{Statut:'Validé',Tiers:'Client A','Axe analytique':'Programme 1','Débit MAD':'1200,50'}},
 {module:'compta',form:'Écritures',record:{Statut:'Validé',Tiers:'Client A','Axe analytique':'Programme 1','Crédit MAD':'200,50'}},
 {module:'compta',form:'Journaux',record:{Statut:'En cours',Tiers:'Fournisseur B','Crédit MAD':'500'}},
 {module:'compta',form:'Écritures',record:{Statut:'En cours','Débit MAD':'100','Axe analytique':'Frais généraux'}},
 {module:'compta',form:'Écritures',record:{Statut:'Annulé',Tiers:'X','Débit MAD':'999'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours'}}
]);
assert.strictEqual(r.lignes,4);assert.strictEqual(r.tiers,2);assert.strictEqual(r.axes,2);
assert.strictEqual(r.sansTiers,1);assert.strictEqual(r.sansAxe,1);
assert.strictEqual(r.debitCents,130050);assert.strictEqual(r.creditCents,70050);
assert.strictEqual(r.desequilibreCents,60000);assert.strictEqual(r.soldesNonNuls,2);
console.log('DIAVICIN Comptabilité — auxiliaires et analytique OK');
