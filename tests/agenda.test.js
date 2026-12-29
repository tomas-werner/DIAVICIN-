import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/agenda.js',import.meta.url),'utf8'),ctx);
const A=ctx.window.DIAVICIN_AGENDA;
const e=(ref,ech,st)=>({module:'m',form:'f',record:{Référence:ref,Libellé:'L'+ref,Responsable:'Sara',Échéance:ech,Statut:st}});
const b=A.build([e('1','2026-12-27','En cours'),e('2','2026-12-28','Brouillon'),e('3','2027-01-02','En cours'),e('4','2027-01-20','En cours'),e('5','2026-12-01','Validé'),e('6','','En cours')],'2026-12-28');
assert.equal(b.retard.length,1);assert.equal(b.aujourdhui.length,1);assert.equal(b.semaine.length,1);assert.equal(b.mois.length,1);assert.equal(b.total,4);
assert.ok(A.relanceText(b.retard[0]).includes('Bonjour Sara'));
console.log('DIAVICIN agenda/relances OK');
