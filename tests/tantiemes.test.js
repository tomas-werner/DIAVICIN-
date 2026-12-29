import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/tantiemes.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_TANTIEMES;
const r=C.allocate(100001,[{lot:'A',tantiemes:300},{lot:'B',tantiemes:700}]);
assert.strictEqual(r.rows.reduce((a,x)=>a+x.amountCents,0),100001);assert.strictEqual(r.rows[1].part,70);
console.log('DIAVICIN Syndic tantièmes répartition OK');
