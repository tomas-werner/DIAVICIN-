import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/schedule.js',import.meta.url),'utf8'),ctx);
const S=ctx.window.DIAVICIN_SCHEDULE;
let r=S.build('1000000',S.DEFAULT_JALONS);
assert.strictEqual(r.errors.length,0);assert.strictEqual(r.rows.length,5);
assert.strictEqual(r.rows.reduce((a,x)=>a+x.cents,0),100000000);
assert.strictEqual(r.rows[4].resteCents,0);assert.strictEqual(r.rows[0].cents,10000000);
// reliquat centimes sur dernier jalon
r=S.build('100.01',[{label:'A',pct:33.33},{label:'B',pct:33.33},{label:'C',pct:33.34}]);
assert.strictEqual(r.rows.reduce((a,x)=>a+x.cents,0),10001);
r=S.build('1000',[{label:'A',pct:50}]);assert.ok(r.errors.length);
r=S.build('0',S.DEFAULT_JALONS);assert.ok(r.errors.length);
r=S.build('1000',[]);assert.ok(r.errors.length);
console.log('DIAVICIN échéancier VEFA OK');
