import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/savquality.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_SAVQUALITY;
let r=C.build([{"module":"sav","form":"Tickets SAV","record":{"Référence":"SAV-1","Statut":"En cours","Montant TTC":"2500","Échéance":"2026-12-01"}},{"module":"qualite","form":"Audits","record":{"Référence":"AUD-1","Statut":"Validé","Montant TTC":"12000"}}],'2026-12-29');assert.strictEqual(r.total,2);assert.strictEqual(r.overdue,1);assert.strictEqual(r.totalCents,1450000);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN SAV / Qualité — tickets, garanties, non-conformités, audits OK');
