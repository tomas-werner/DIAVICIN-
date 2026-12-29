import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/fiscalbank.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_FISCALBANK;
let r=C.build([{module:'fiscal',form:'Déclarations TVA',record:{Référence:'TVA-1',Statut:'Validé','Montant TTC':'20000'}},{module:'banque',form:'Rapprochements bancaires',record:{Référence:'RB-1',Statut:'En cours','Montant TTC':'5000',Échéance:'2026-12-01'}}],'2026-12-29');assert.strictEqual(r.validatedCents,2000000);assert.strictEqual(r.pendingCents,500000);assert.strictEqual(r.overdue,1);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN Fiscal / Banque — échéances, rapprochement, écarts OK');
