import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/report.js',import.meta.url),'utf8'),ctx);
const R=ctx.window.DIAVICIN_REPORT;
const s=R.summarize([
 {module:'finance',record:{Statut:'Validé','Montant TTC':'1200,50'}},
 {module:'finance',record:{Statut:'En attente validation','Montant TTC':'300'}},
 {module:'rh',record:{Statut:'Brouillon','Montant TTC':''}}]);
assert.equal(s.total,3);assert.equal(s.ttcCents,150050);assert.equal(s.validatedCents,120050);
assert.equal(s.modules[0].module,'finance');assert.equal(s.modules[0].pending,1);
assert.equal(R.summarize([]).total,0);
console.log('DIAVICIN rapport synthèse OK');
