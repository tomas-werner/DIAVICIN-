import assert from 'node:assert/strict';
import fs from 'node:fs';
import {financeReader,financeRead,financeViews} from '../api/_lib/finance-read.js';
import {guardRoute} from '../api/_lib/route-guard.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,product:'business',role:'reviewer'};
assert(financeReader(u));assert(!financeReader({...u,role:'editor'}));assert(!financeReader({...u,product:'portal'}));
assert(guardRoute(u,'GET','/api/finance-read').allowed);assert(!guardRoute(u,'POST','/api/finance-read').allowed);
function fake({n=5,unsafe=false,rows=[]}={}){const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return{rows:sql.includes('pg_class')?[{n}]:sql.includes('bool_or')?[{unsafe}]:rows};}};}
for(const view of financeViews().filter(v=>!['balance','lettering'].includes(v))){const x=fake();const v=await financeRead(x,u,{view,offset:'50'});assert(v.readOnly);assert(!v.postingPerformed);assert.deepEqual(x.calls[2][1],[id,50,50]);assert.match(x.calls[2][0],/company_id=\$1/);}
for(const query of [{view:'constructor'},{view:'accounts',offset:['1']},{view:'entries',offset:'-1'}])await assert.rejects(financeRead(fake(),u,query),/vue_finance_invalide/);
await assert.rejects(financeRead(fake({n:4}),u,{view:'accounts'}),/rls_finance_non_prouvee/);
await assert.rejects(financeRead(fake({unsafe:true}),u,{view:'accounts'}),/droits_finance_excessifs/);
await assert.rejects(financeRead(fake({rows:[{actual_lines:2,line_count:2,debit_cents:'5',credit_cents:'4'}]}),u,{view:'entries'}),/journal_incoherent/);
const sql=fs.readFileSync(new URL('../db/int02a-finance-read-preview.sql',import.meta.url),'utf8');assert.doesNotMatch(sql,/grant\s+(insert|update|delete|all)/i);assert(!sql.includes('source_creator'));
console.log('INT-02A finance : 4 consultations, tenant/RLS/droits, aucun posting OK');
