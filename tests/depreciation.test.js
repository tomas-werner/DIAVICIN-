import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/depreciation.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_DEPRECIATION;
for(const m of ['lineaire','degressif']){const p=C.plan(100001,5,m,1.5,2026);assert.strictEqual(p.rows.length,5);assert.strictEqual(p.totalCents,100001);assert.strictEqual(p.rows[4].vncCents,0)}
console.log('DIAVICIN Immobilisations amortissements linéaire/dégressif OK');
