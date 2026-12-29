import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/kpidict.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_KPIDICT;const b=C.build([]);
assert.strictEqual(b.total,192);assert.strictEqual(b.domains,15);assert.strictEqual(b.fields,21);
assert.strictEqual(new Set(C.dictionary().map(k=>k.code)).size,192);
console.log('DIAVICIN Dictionnaire KPI 192/15 domaines, 21 champs OK');
