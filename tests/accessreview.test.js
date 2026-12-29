import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/accessreview.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_ACCESSREVIEW;
const r=api.build([{record:{_createdBy:'a@test',_history:[{action:'approve',by:'a@test'}]}},{record:{}}]);assert.strictEqual(r.autoValidation,1);assert.strictEqual(r.sansCreateur,1);
console.log('DIAVICIN Administration — revue des accès et séparation des tâches OK');
