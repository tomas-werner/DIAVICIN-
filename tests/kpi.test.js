import fs from 'node:fs';import assert from 'node:assert';
const window={};eval(fs.readFileSync(new URL('../public/kpi.js',import.meta.url),'utf8'));
const K=window.DIAVICIN_KPI;
let r=K.compute([],'2026-12-28');
assert.equal(r.total,0);assert.equal(r.approvalRate,null);assert.equal(r.totalCents,0);
r=K.compute([
 {module:'ventes',record:{Statut:'Validé','Montant TTC':'1200.00','Échéance':'2026-12-01'}},
 {module:'ventes',record:{Statut:'En attente validation','Montant TTC':'600,50','Échéance':'2026-12-20'}},
 {module:'achats',record:{Statut:'Brouillon','Montant TTC':'','Échéance':'2027-01-02'}},
 {module:'achats',record:{Statut:'Rejeté','Montant TTC':'100','Échéance':'2026-12-01'}},
 {module:'rh',record:{Statut:'Clôturé','Montant TTC':'300','Échéance':'2026-01-01'}},
],'2026-12-28');
assert.equal(r.total,5);assert.equal(r.pending,1);assert.equal(r.overdue,2);assert.equal(r.due7,1);
assert.equal(r.validatedCents,150000);assert.equal(r.totalCents,220050);
assert.equal(r.approvalRate,67);assert.equal(r.topModules[0].count,2);
assert(K.fmtMad(150000).includes('MAD'));
console.log('DIAVICIN KPI/BI OK');
