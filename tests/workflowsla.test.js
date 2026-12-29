import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/workflowsla.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_WORKFLOWSLA;
const r=api.build([{record:{Statut:'En attente validation',Date:'2026-12-28'}},{record:{Statut:'En attente validation',Date:'2026-12-24'}},{record:{Statut:'En attente validation',Date:'2026-12-01'}}],'2026-12-29');assert.strictEqual(r.dansDelai,1);assert.strictEqual(r.aRelancer,1);assert.strictEqual(r.escalade,1);
console.log('DIAVICIN Workflows — SLA, délais et escalades proposées OK');
