import assert from 'node:assert/strict';
import {specializedReader,specializedRead,domainConfig} from '../api/_lib/specialized-read.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,product:'business',role:'admin'};
for(const role of ['editor','reviewer','viewer'])assert(!specializedReader({...u,role},'audit'));
for(const product of ['saas','portal'])assert(!specializedReader({...u,product},'audit'));
assert.equal(domainConfig('audit').flag,'DIAVICIN_ADMIN_AUDIT_READ_PREVIEW_ENABLED');
const fake=(rows,unsafe=false,n=1)=>({query:async(sql,params)=>{
 if(sql.includes('pg_class'))return {rows:[{n}]};
 if(sql.includes('bool_or')){assert.match(sql,/INSERT WITH GRANT OPTION,UPDATE/);return {rows:[{unsafe}]};}
 assert.match(sql,/where company_id=\$1 group by action/);assert.deepEqual(params,[id,50,0]);return {rows};
}});
const q={domain:'audit',view:'actions'};
const x=await specializedRead(fake([{action:'record.create',event_count:1,detail:'TEST'}]),u,q);
assert.deepEqual(x.rows,[{action:'record.create',event_count:1}]);
await assert.rejects(specializedRead(fake([],true),u,q),/droits_specialises_excessifs/);
await assert.rejects(specializedRead(fake([],false,0),u,q),/rls_specialisee_non_prouvee/);
await assert.rejects(specializedRead(fake([{action:'other',event_count:1}]),u,q),/audit_incoherent/);
console.log('INT-07B audit agrégé: admin Business, RLS, append-only, aucune identité');
