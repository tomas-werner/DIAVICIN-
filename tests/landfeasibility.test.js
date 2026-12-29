import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/landfeasibility.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_LANDFEASIBILITY;
const r=api.build([
 {module:'foncier',form:'Études de faisabilité',record:{Version:'V1','Recettes prévues':1000000,'Prix demandé MAD':300000,'Coût travaux':400000,Frais:50000}},
 {module:'foncier',form:'Prospection foncière',record:{'Prix demandé MAD':100000}},
 {module:'crm',form:'Prospects',record:{'Recettes prévues':999,'Prix demandé MAD':1}}
]);
assert.strictEqual(r.scenarios,1);assert.strictEqual(r.versions,1);assert.strictEqual(r.incompletes,1);
assert.strictEqual(r.recettesCents,100000000);assert.strictEqual(r.coutsCents,75000000);
assert.strictEqual(r.margeCents,25000000);assert.strictEqual(r.margePct,25);assert.strictEqual(r.stressCents,7500000);
console.log('DIAVICIN Foncier — faisabilité et scénarios OK');
