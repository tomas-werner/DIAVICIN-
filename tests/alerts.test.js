import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/alerts.js',import.meta.url),'utf8'),ctx);
const A=ctx.window.DIAVICIN_ALERTS;
const out=A.build([
 {module:'finance',form:'Appels',record:{Référence:'A1',Libellé:'x',Statut:'En cours',Responsable:'',Date:'2026-12-01','Échéance':'2026-12-20'}},
 {module:'vefa',form:'Contrats',record:{Référence:'a1',Libellé:'y',Statut:'En attente validation',Responsable:'Sara',Date:'2026-12-28'}},
 {module:'rh',form:'Paie',record:{Référence:'P1',Libellé:'z',Statut:'Clôturé',Responsable:'',Date:''}}],
 '2026-12-28');
assert.equal(out.critiques,3); // retard + 2 doublons
assert.ok(out.alerts.some(a=>a.type==='validation'));
assert.ok(out.alerts.some(a=>a.type==='responsable'));
assert.equal(A.build([], '2026-12-28').total,0);
console.log('DIAVICIN alertes OK');
