import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/accounting.js',import.meta.url),'utf8'),ctx);
const A=ctx.window.DIAVICIN_ACCOUNTING;
let r=A.build([
 {module:'ventes',form:'Appels de fonds',record:{Référence:'AF-1',Statut:'Validé','Montant HT':'1000','TVA %':'20','Montant TTC':'1200'}},
 {module:'achats',form:'Commandes',record:{Référence:'CMD-1',Statut:'Clôturé','Montant HT':'500','Montant TTC':'600'}},
 {module:'ventes',form:'Appels de fonds',record:{Référence:'AF-2',Statut:'Brouillon','Montant TTC':'999'}}]);
assert.strictEqual(r.scanned,2);assert.strictEqual(r.balanced,true);
assert.strictEqual(r.debitCents,180000);assert.strictEqual(r.creditCents,180000);
assert.ok(r.lines.some(x=>x.compte==='4455'&&x.creditCents===20000));
r=A.build([]);assert.strictEqual(r.balanced,true);assert.strictEqual(r.lines.length,0);
console.log('DIAVICIN aperçu écritures comptables OK');
