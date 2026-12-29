import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/saleslegal.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_SALESLEGAL;
let r=C.build([{"module":"ventes","form":"Appels de fonds","record":{"Référence":"AF-1","Statut":"Validé","Montant TTC":"300000"}},{"module":"actes","form":"Dossiers notariés","record":{"Référence":"NOT-1","Statut":"En cours","Montant TTC":"45000","Échéance":"2026-12-01"}}],'2026-12-29');assert.strictEqual(r.total,2);assert.strictEqual(r.overdue,1);assert.strictEqual(r.totalCents,34500000);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN Ventes VEFA / Actes — réservations, appels, notaire, contentieux OK');
