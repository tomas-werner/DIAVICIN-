import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/credit.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_CREDIT;
const s=C.schedule(12000000,0,12,'2026-01-01');assert.strictEqual(s.rows.length,12);assert.strictEqual(s.rows[11].balanceCents,0);assert.strictEqual(s.totalPaidCents,12000000);
const s2=C.schedule(100000000,5,12);assert.strictEqual(s2.rows[11].balanceCents,0);assert.ok(s2.totalInterestCents>0);
assert.strictEqual(C.escrowRelease(100001,[10,20,30,25,15]).rows.reduce((a,r)=>a+r.amountCents,0),100001);
assert.strictEqual(C.escrowRelease(1000,[50,40]).ok,false);
console.log('DIAVICIN Crédits & séquestres échéanciers centimes exacts OK');
