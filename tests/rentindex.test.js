import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/rentindex.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_RENTINDEX;
assert.strictEqual(C.indexedRent(500000,100,104).loyerCents,520000);
assert.strictEqual(C.prorata(310000,15,31),150000);
console.log('DIAVICIN Locatif indexation prorata OK');
