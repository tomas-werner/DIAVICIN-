import assert from 'node:assert/strict';
import fs from 'node:fs';
import {specializedReader,specializedRead} from '../api/_lib/specialized-read.js';
import {KPI_CONTRACT_ROWS,KPI_DICTIONARY_SHA256} from '../api/_lib/kpi-contract-data.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,product:'business',role:'reviewer'};
assert.equal(KPI_CONTRACT_ROWS.length,192);assert(specializedReader(u,'bi'));assert(!specializedReader({...u,role:'viewer'},'bi'));
function fake(rows){const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return{rows:sql.includes('pg_class')?[{n:1}]:sql.includes('bool_or')?[{unsafe:false}]:rows};}};}
const f=fake([{code:'KPI-001',scope_count:0,approved_current:0,stale_dictionary:0}]);const x=await specializedRead(f,u,{domain:'bi',view:'mappings'});assert.equal(x.dictionaryCount,192);assert.equal(x.rows[0].value,null);assert.equal(x.rows[0].scope_count,0);assert.match(x.rows[0].measure_status,/ND/);assert.equal(f.calls[2][1][3].length,192);assert.equal(f.calls[2][1][5],KPI_DICTIONARY_SHA256);assert.match(f.calls[2][0],/where company_id=\$1/);
await assert.rejects(specializedRead(fake([{code:'KPI-999',scope_count:0,approved_current:0,stale_dictionary:0}]),u,{domain:'bi',view:'mappings'}),/mapping_incoherent/);
await assert.rejects(specializedRead(fake([{code:'KPI-001',scope_count:1,approved_current:2,stale_dictionary:0}]),u,{domain:'bi',view:'mappings'}),/mapping_incoherent/);
const sql=fs.readFileSync(new URL('../db/int05a-kpi-bindings-preview.sql',import.meta.url),'utf8');assert.match(sql,/unique\(company_id,scope_id,kpi_code,version\)/);assert.match(sql,/owner_id<>validator_id/);assert.doesNotMatch(sql,/grant[^;]*variables|grant\s+(insert|update|delete|all)/i);
console.log('INT-05A 192 mappings : version, périmètres, ND et absence de mesure fabriquée OK');
