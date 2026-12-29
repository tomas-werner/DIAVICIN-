import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/gantt.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_GANTT.build([{module:'projets',form:'Phases / planning',record:{Référence:'P1',Date:'2026-01-01',Échéance:'2026-06-01','Avancement %':'50',Statut:'En cours'}}],'2026-12-29');
assert.strictEqual(r.total,1);assert.strictEqual(r.late,1);assert.strictEqual(r.rows[0].dureeJours,151);
console.log('DIAVICIN Planning Gantt projets OK');
