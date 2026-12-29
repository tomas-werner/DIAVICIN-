import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/bankmatch.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_BANKMATCH;
const r=C.build([{module:'banque',form:'Relevés bancaires',record:{Référence:'RB1',Libellé:'Virement client Atlas',Date:'2026-12-10','Montant TTC':'50000'}},
{module:'finance',form:'Encaissements',record:{Référence:'EN1',Libellé:'Client Atlas',Date:'2026-12-10','Montant TTC':'50000'}},
{module:'finance',form:'Encaissements',record:{Référence:'EN2',Libellé:'Autre',Date:'2026-12-10','Montant TTC':'123'}}]);
assert.strictEqual(r.proposals,1);assert.ok(r.rows[0].score>=60);assert.strictEqual(r.unmatchedBook,1);
console.log('DIAVICIN Rapprochement bancaire proposé scoré OK');
