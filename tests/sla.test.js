import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/sla.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_SLA.build([{form:'Tickets SAV',record:{Référence:'T1',Priorité:'Critique',Date:'2026-12-20',Statut:'En cours'}}],'2026-12-29');
assert.strictEqual(r.breaches,1);assert.match(r.rows[0].escalade,/Niveau 2/);
console.log('DIAVICIN SAV SLA escalades OK');
