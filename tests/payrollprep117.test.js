import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('payrollprep.js').DIAVICIN_PAYROLLPREP;const x=p.prepare({'Salaire brut':'10000,50',Primes:'500',Retenues:'2000',Avances:'100',Employé:'A'});a.strictEqual(x.netCents,840050);a.strictEqual(x.complet,true);const b=p.build([{module:'Paie',form:'Bulletins',record:{'Salaire brut':'1000'}},{module:'Paie',form:'Bulletins',record:{Statut:'Annulé','Salaire brut':'9999'}}]);a.strictEqual(b.bulletins,1);a.strictEqual(b.incomplets,1);a.strictEqual(b.auto,0);
console.log('payrollprep117 OK');
