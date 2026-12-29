import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/cndp.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_CNDP.build([{form:'Registre CNDP traitements',record:{}},{form:'Demandes droits accès',record:{Référence:'R1',Date:'2026-11-01',Statut:'En cours'}}],'2026-12-29',30);
assert.strictEqual(r.traitements,1);assert.strictEqual(r.enRetard,1);
console.log('DIAVICIN CNDP registre et droits OK');
