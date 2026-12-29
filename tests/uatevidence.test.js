import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/uatevidence.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_UATEVIDENCE;
const r=api.build([{record:{Statut:'Validé'}},{record:{Statut:'En attente validation'}},{record:{Statut:'Rejeté'}}]);assert.strictEqual(r.validees,1);assert.strictEqual(r.tauxPreuve,33);
console.log('DIAVICIN Recette — matrice de preuves UAT / production OK');
