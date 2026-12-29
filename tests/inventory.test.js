import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/inventory.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_INVENTORY.build([{form:'Inventaires',record:{Référence:'A1','Quantité théorique':'10','Quantité physique':'8','Coût moyen':'100'}}]);
assert.strictEqual(r.ecarts,1);assert.strictEqual(r.rows[0].ecart,-2);assert.strictEqual(r.valeurCents,80000);
console.log('DIAVICIN Inventaire physique écarts valorisation CMP OK');
