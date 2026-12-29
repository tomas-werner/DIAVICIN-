import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/vat.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_VAT;
const r=C.build([{module:'ventes',form:'Factures clients',record:{Statut:'Validé',Date:'2026-12-05','Montant HT':'100000','Montant TVA':'20000','Taux TVA %':'20'}},
{module:'achats',form:'Factures fournisseurs',record:{Statut:'Validé',Date:'2026-12-06','Montant HT':'50000','Montant TVA':'10000'}},
{module:'ventes',form:'Factures clients',record:{Statut:'Brouillon',Date:'2026-12-05','Montant TVA':'999'}}],'2026-12',300000);
assert.strictEqual(r.collecteeCents,2000000);assert.strictEqual(r.deductibleCents,1000000);assert.strictEqual(r.aPayerCents,700000);
console.log('DIAVICIN Fiscalité TVA synthèse OK');
