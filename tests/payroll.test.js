import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/payroll.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_PAYROLL;
const r=C.simulate(1000000,{cotisations:[{nom:'Test',taux:10,plafondCents:600000}],tranchesIR:[{plafondCents:500000,taux:0},{taux:20}]});
assert.strictEqual(r.totalCotisationsCents,60000);assert.strictEqual(r.imposableCents,940000);
assert.strictEqual(r.irCents,88000);assert.strictEqual(r.netCents,852000);assert.match(r.mention,/valider/);
console.log('DIAVICIN Paie simulateur paramétré OK');
