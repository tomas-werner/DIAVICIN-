import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/landstock.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_LANDSTOCK;
let r=C.build([{"module":"foncier","form":"Titres fonciers","record":{"Référence":"TF-1","Statut":"Validé","Montant TTC":"1500000"}},{"module":"stock","form":"Lots / unités","record":{"Référence":"LOT-A1","Statut":"En cours","Montant TTC":"900000","Échéance":"2026-12-01"}}],'2026-12-29');assert.strictEqual(r.total,2);assert.strictEqual(r.overdue,1);assert.strictEqual(r.totalCents,240000000);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN Foncier / Projets / Stock — terrains, programmes, lots OK');
