import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/relations.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_RELATIONS;
const r=api.build([{record:{'Référence':'PRG-1'}},{record:{'Référence':'LOT-1',Programme:'PRG-1',Client:'CLI-9'}}]);assert.strictEqual(r.liens,2);assert.strictEqual(r.orphelins,1);assert.strictEqual(r.complets,1);
console.log('DIAVICIN Intégrité des relations — références orphelines OK');
