import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/lettrage.js',import.meta.url),'utf8'),ctx);
const r=ctx.window.DIAVICIN_LETTRAGE.build([
{form:'Écritures comptables',record:{Référence:'E1',Compte:'4111',Débit:'1000'}},
{form:'Écritures comptables',record:{Référence:'E2',Compte:'4111',Crédit:'1000'}},
{form:'Écritures comptables',record:{Référence:'E3',Compte:'4111',Débit:'500'}}]);
assert.strictEqual(r.proposals,1);assert.strictEqual(r.unmatched,1);
console.log('DIAVICIN Lettrage proposé OK');
