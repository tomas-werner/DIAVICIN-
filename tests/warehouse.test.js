import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/warehouse.js',import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_WAREHOUSE;
const r=api.build([
 {module:'stocks',form:'Entrées / sorties',record:{Article:'Ciment',Emplacement:'Dépôt A','Quantité entrée':100,'Stock min':20}},
 {module:'stocks',form:'Entrées / sorties',record:{Article:'Ciment',Emplacement:'Dépôt A','Quantité sortie':85}},
 {module:'stocks',form:'Inventaires',record:{Article:'Acier',Emplacement:'Dépôt B',Quantité:5,'Stock min':10}},
 {module:'stocks',form:'Articles',record:{Article:'Sable'}}
]);
assert.strictEqual(r.entrepots,2);assert.strictEqual(r.articles,2);assert.strictEqual(r.references,2);
assert.strictEqual(r.alertes,2);assert.strictEqual(r.incompletes,1);
assert.strictEqual(r.rows.find(x=>x.article==='Ciment').quantite,15);
assert.strictEqual(r.rows.find(x=>x.article==='Acier').manque,5);
console.log('DIAVICIN Stocks — entrepôts, seuils et réapprovisionnement OK');
