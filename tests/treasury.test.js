import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/treasury.js',import.meta.url),'utf8'),ctx);
const T=ctx.window.DIAVICIN_TREASURY;
const f=T.forecast([
 {module:'finance',form:'Appels de fonds',record:{Statut:'Validé','Montant TTC':'1000','Échéance':'2026-12-30'}},
 {module:'achats',form:'Commandes fournisseur',record:{Statut:'En cours','Montant TTC':'400','Échéance':'2026-12-31'}},
 {module:'divers',form:'Note',record:{Statut:'Brouillon','Montant TTC':'50','Échéance':'2026-12-20'}},
 {module:'finance',form:'Appels de fonds',record:{Statut:'Annulé','Montant TTC':'999','Échéance':'2026-12-30'}}],
 '2026-12-28');
assert.equal(f.totalEntreesCents,100000);
assert.equal(f.totalSortiesCents,40000);
assert.equal(f.totalInconnuCents,5000);
assert.equal(f.rows[1].netCents,60000);
assert.equal(f.rows[1].cumulCents,60000);
console.log('DIAVICIN trésorerie 13 semaines OK');
