import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/taxreturns.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_TAXRETURNS;
const r=api.build([
 {module:'fiscal',form:'Déclarations',record:{Statut:'En attente validation',Type:'TVA',Échéance:'2026-12-20','Montant estimé MAD':'15000,25',Pièces:'complet'}},
 {module:'fiscal',form:'TVA',record:{Statut:'En cours',Type:'TVA',Échéance:'2026-12-10','Montant estimé MAD':'2000'}},
 {module:'fiscal',form:'IS / IR',record:{Statut:'Validé',Type:'IS',Échéance:'2026-11-30','Montant estimé MAD':'50000',Pièces:'complet'}},
 {module:'fiscal',form:'Déclarations',record:{Statut:'Annulé',Type:'TVA','Montant estimé MAD':'999'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours'}}
],'2026-12-29');
assert.strictEqual(r.declarations,3);assert.strictEqual(r.types,2);
assert.strictEqual(r.pretes,1);assert.strictEqual(r.deposees,1);
assert.strictEqual(r.enRetard,2);assert.strictEqual(r.piecesManquantes,1);
assert.strictEqual(r.estimeCents,6700025);
console.log('DIAVICIN Fiscalité — déclarations préparées OK');
