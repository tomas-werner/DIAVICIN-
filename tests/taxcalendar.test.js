import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/taxcalendar.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_TAXCALENDAR.build([{form:'Déclarations TVA',record:{Référence:'D1',Échéance:'2026-12-20',Statut:'En cours'}},{form:'Déclarations TVA',record:{Référence:'D2',Échéance:'2027-01-15',Statut:'En cours'}}],'2026-12-29');
assert.strictEqual(r.late,1);assert.strictEqual(r.due30,1);
console.log('DIAVICIN Échéancier fiscal OK');
