import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/bifresh.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_BIFRESH;
const r=api.build([{module:'CRM',record:{Date:'2026-12-20'}},{module:'Finance',record:{Date:'2026-01-01'}}],'2026-12-29');assert.strictEqual(r.modules,2);assert.strictEqual(r.recentes,1);assert.strictEqual(r.anciennes,1);
console.log('DIAVICIN BI — fraîcheur et couverture des snapshots OK');
