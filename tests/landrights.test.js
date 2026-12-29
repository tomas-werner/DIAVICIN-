import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/landrights.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_LANDRIGHTS;
const r=api.build([
 {module:'foncier',form:'Acquisition',record:{Statut:'En cours','Titre foncier':'TF1','Quote-part %':'60','Pièce titre':'acte.pdf'}},
 {module:'foncier',form:'Acquisition',record:{Statut:'En cours','Titre foncier':'TF1','Quote-part %':'30'}},
 {module:'foncier',form:'Servitudes',record:{Statut:'En cours','Titre foncier':'TF2',Servitude:'Passage','Pièce titre':'plan.pdf'}},
 {module:'foncier',form:'Conditions suspensives',record:{Statut:'En cours','Titre foncier':'TF1','Condition suspensive':'Permis',Échéance:'2026-12-28','Pièce titre':'permis.pdf'}},
 {module:'foncier',form:'Acquisition',record:{Statut:'Annulé','Titre foncier':'TF9','Quote-part %':'100'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours'}}
],'2026-12-29');
assert.strictEqual(r.lignes,4);assert.strictEqual(r.titres,2);
assert.strictEqual(r.rows.find(t=>t.tf==='TF1').quoteParts,90);
assert.strictEqual(r.rows.find(t=>t.tf==='TF1').ecart100,10);
assert.strictEqual(r.titresIncomplets,1);assert.strictEqual(r.servitudes,1);
assert.strictEqual(r.conditions,1);assert.strictEqual(r.conditionsRetard,1);
assert.strictEqual(r.piecesManquantes,1);
console.log('DIAVICIN Foncier — quotes-parts, servitudes, conditions OK');
