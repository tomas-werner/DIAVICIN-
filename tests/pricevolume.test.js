import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/pricevolume.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_PRICEVOLUME;
const r=api.build([{module:'Contrôle de gestion',form:'Écarts',record:{'Prix budget':100,'Prix réel':110,'Quantité budget':10,'Quantité réelle':12}}]);assert.strictEqual(r.lignes,1);assert.strictEqual(r.ecartPrixCents,12000);assert.strictEqual(r.ecartVolumeCents,20000);assert.strictEqual(r.ecartTotalCents,32000);
console.log('DIAVICIN Contrôle de gestion — écarts prix et volume OK');
