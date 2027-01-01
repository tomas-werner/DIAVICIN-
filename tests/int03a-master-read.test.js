import assert from 'node:assert/strict';
import fs from 'node:fs';
import {specializedReader,specializedRead,domainConfig} from '../api/_lib/specialized-read.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,product:'business',role:'reviewer'};
assert(specializedReader(u,'master'));assert(!specializedReader({...u,role:'editor'},'master'));assert(!domainConfig('__proto__'));
function fake({n=3,unsafe=false}={}){const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return{rows:sql.includes('pg_class')?[{n}]:sql.includes('bool_or')?[{unsafe}]:[]};}};}
for(const view of ['parties','items','tariffs','units','currencies']){const f=fake();const x=await specializedRead(f,u,{domain:'master',view,offset:'50'});assert(x.readOnly);assert.deepEqual(f.calls[2][1],[id,50,50]);assert.match(f.calls[2][0],/where company_id=\$1/);assert.match(f.calls[2][0],/distinct on\(id\)/);}
await assert.rejects(specializedRead(fake({n:2}),u,{domain:'master',view:'items'}),/rls_specialisee_non_prouvee/);
await assert.rejects(specializedRead(fake({unsafe:true}),u,{domain:'master',view:'items'}),/droits_specialises_excessifs/);
await assert.rejects(specializedRead(fake(),u,{domain:'master',view:'constructor'}),/vue_specialisee_invalide/);
const sql=fs.readFileSync(new URL('../db/int03a-master-preview.sql',import.meta.url),'utf8');assert.match(sql,/foreign key\(company_id,party_id,party_version\)/);assert.match(sql,/foreign key\(company_id,item_id,item_version\)/);assert.match(sql,/force row level security/);assert.doesNotMatch(sql,/grant\s+(insert|update|delete|all)/i);assert.match(sql,/author_id<>approver_id/);
console.log('INT-03A référentiels versionnés, isolation, droits SELECT et aucune mutation OK');
