import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/scurve.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_SCURVE;
const r=api.build([{module:'Chantier',form:'Situations',record:{'Avancement %':40,'Avancement prévu %':50,'Montant TTC':100000,'Jours de retard':10,'Pénalité % par jour':0.1,'Plafond pénalité %':5}}]);assert.strictEqual(r.avancementPct,40);assert.strictEqual(r.prevuPct,50);assert.strictEqual(r.ecartPoints,-10);assert.strictEqual(r.penaliteCents,100000);
console.log('DIAVICIN Chantier — courbe S et pénalités paramétrées OK');
