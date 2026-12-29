import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/hr.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_HR;
let r=C.build([{module:'rh',form:'Contrats de travail',record:{Référence:'E-1',Statut:'Validé','Salaire brut':'10000'}},{module:'paie',form:'Bulletins de paie',record:{Référence:'P-1',Statut:'En cours','Montant TTC':'9500',Échéance:'2026-12-01'}},{module:'rh',form:'Congés',record:{Référence:'C-1',Statut:'Annulé'}}],'2026-12-29');assert.strictEqual(r.total,2);assert.strictEqual(r.grossCents,1000000);assert.strictEqual(r.overdue,1);
assert.strictEqual(C.build([]).total,0);
console.log('DIAVICIN RH / Paie — effectif, contrats, congés, masse salariale OK');
