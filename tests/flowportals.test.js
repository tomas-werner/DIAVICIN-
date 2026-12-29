import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/flowportals.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_FLOWPORTALS;
let r=C.build([{"module":"x","form":"workflow","record":{"Référence":"A-1","Statut":"En attente validation","Montant TTC":"0","Échéance":"2026-12-01"}},{"module":"y","form":"portail","record":{"Référence":"B-1","Statut":"Validé","Montant TTC":"250000"}}],'2026-12-29');assert.strictEqual(r.total,2);assert.strictEqual(r.overdue,1);assert.strictEqual(r.totalCents,25000000);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN Workflows / Portails — approbations, délégations, demandes externes OK');
