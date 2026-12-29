import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/tenant.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_TENANT.checkQuota({utilisateurs:12,stockGo:3},{utilisateurs:10,stockGo:5});
assert.strictEqual(r.depassements,1);assert.strictEqual(r.rows[0].pct,120);
console.log('DIAVICIN SaaS quotas tenant OK');
