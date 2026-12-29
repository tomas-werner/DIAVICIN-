import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/progscenario.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_PROGSCENARIO;
const r=api.build([{module:'Ventes',form:'VEFA',record:{Statut:'Validé','Montant TTC':1000}},{module:'Chantier',form:'Travaux',record:{Statut:'Validé','Montant TTC':600}}]);assert.strictEqual(r.margeCents,40000);assert.strictEqual(r.margeStressCents,24000);
console.log('DIAVICIN Contrôle de gestion — rentabilité programme et scénarios OK');
