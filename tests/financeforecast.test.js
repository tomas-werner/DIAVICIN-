import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/financeforecast.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_FINANCEFORECAST;
const r=api.build([
 {module:'finance',form:'Budgets',record:{Statut:'Validé',Période:'2026-12',Sens:'Entrée','Prévisionnel MAD':'100000','Réalisé MAD':'80000,50'}},
 {module:'finance',form:'Budgets',record:{Statut:'En cours',Période:'2026-12',Sens:'Sortie charge','Prévisionnel MAD':'50000','Réalisé MAD':'60000'}},
 {module:'bi',form:'Budgets vs réel',record:{Statut:'Validé',Période:'2027-01',Sens:'Entrée','Prévisionnel MAD':'20000','Réalisé MAD':'21000'}},
 {module:'finance',form:'Budgets',record:{Statut:'Annulé',Sens:'Entrée','Prévisionnel MAD':'999','Réalisé MAD':'999'}},
 {module:'finance',form:'Budgets',record:{Statut:'En cours',Sens:'Entrée','Prévisionnel MAD':'1000'}},
 {module:'crm',form:'Prospects',record:{Statut:'En cours'}}
]);
assert.strictEqual(r.lignes,3);assert.strictEqual(r.periodes,2);
assert.strictEqual(r.prevuCents,17000000);assert.strictEqual(r.realiseCents,16100050);
assert.strictEqual(r.ecartCents,-899950);assert.strictEqual(r.tauxRealisation,94.7);
assert.strictEqual(r.depassees,2);assert.strictEqual(r.incompletes,1);
console.log('DIAVICIN Finance — prévisionnel vs réalisé OK');
