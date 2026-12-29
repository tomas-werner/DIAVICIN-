import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/posting.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_POSTING;
const r=api.build([{module:'Finance',form:'Factures',record:{'Référence':'F1',Statut:'Validé','Montant TTC':'120,50',_version:1}}]);assert.strictEqual(r.debitCents,12050);assert.strictEqual(r.creditCents,12050);assert.ok(r.plans[0].cleIdempotence.startsWith('post-'));
console.log('DIAVICIN Comptabilité — plan de posting idempotent à valider OK');
