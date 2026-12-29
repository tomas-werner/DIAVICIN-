import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/leaves.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_LEAVES;
// 2026-12-28 lundi -> 2027-01-01 vendredi = 5 jours ouvrés, moins 1 férié = 4
assert.strictEqual(C.workdays('2026-12-28','2027-01-01',['2027-01-01']),4);
assert.strictEqual(C.balance(22,5,2).disponible,19);
console.log('DIAVICIN Congés jours ouvrés soldes OK');
