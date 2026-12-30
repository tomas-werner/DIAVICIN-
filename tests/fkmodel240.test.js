import a from 'node:assert';import {validateFkGraph} from '../api/_lib/fk-model.js';
const tables=[{name:'companies'},{name:'records'},{name:'documents'}];
const ok=validateFkGraph(tables,[{from:'documents',to:'records',tenantScoped:true,columns:['record_id','company_id'],onDelete:'restrict'}]);
a.equal(ok.ok,true);a.equal(ok.remainingTables,159);a.equal(ok.migratedProven,0);
a.equal(validateFkGraph(tables,[{from:'documents',to:'absente'}]).ok,false);
a.equal(validateFkGraph(tables,[{from:'documents',to:'records',tenantScoped:true,columns:['record_id']}]).ok,false);
console.log('fkmodel240 OK');
