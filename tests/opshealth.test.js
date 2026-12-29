import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/opshealth.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_OPSHEALTH.build([{record:{Statut:'En attente validation'}}],{production_authorized:false,neon:false,github:false});
assert.strictEqual(r.productionAutorisee,false);assert.strictEqual(r.portesOuvertes.length,2);assert.strictEqual(r.enAttente,1);
console.log('DIAVICIN Supervision exploitation portes OK');
