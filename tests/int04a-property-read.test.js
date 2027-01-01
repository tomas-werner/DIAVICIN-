import assert from 'node:assert/strict';
import fs from 'node:fs';
import {specializedReader,specializedRead,domainConfig} from '../api/_lib/specialized-read.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,product:'business',role:'reviewer'};
assert(specializedReader(u,'property'));assert(!specializedReader({...u,role:'viewer'},'property'));assert.equal(domainConfig('property').tables.length,5);
function fake({n=5,unsafe=false}={}){const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return{rows:sql.includes('pg_class')?[{n}]:sql.includes('bool_or')?[{unsafe}]:[]};}};}
for(const view of ['land','programs','buildings','units','availability']){const f=fake();const x=await specializedRead(f,u,{domain:'property',view});assert(x.readOnly);assert.deepEqual(f.calls[2][1],[id,50,0]);assert.match(f.calls[2][0],/where [a-z]+\.company_id=\$1/);assert.match(f.calls[2][0],/r.company_id=/);}
const f=fake();await specializedRead(f,u,{domain:'property',view:'units'});assert.match(f.calls[2][0],/c.company_id=u.company_id and c.lot_id=u.record_id/);assert.match(f.calls[2][0],/source_type_ok/);assert.match(f.calls[2][0],/u.price_cents::text/);assert(!f.calls[2][0].includes('update '));
await assert.rejects(specializedRead(fake({n:4}),u,{domain:'property',view:'units'}),/rls_specialisee_non_prouvee/);
const sql=fs.readFileSync(new URL('../db/int04a-immobilier-read-preview.sql',import.meta.url),'utf8');assert.match(sql,/for select to diavicin_app using/);assert.doesNotMatch(sql,/grant\s+(insert|update|delete|all)/i);assert(!sql.includes('imm_claim_transfer_events'));
console.log('INT-04A graphe immobilier : 4 consultations, source et revendication, lecture seule OK');
