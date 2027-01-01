import assert from 'node:assert/strict';
import fs from 'node:fs';
import {specializedReader,specializedRead} from '../api/_lib/specialized-read.js';
const companyId='11111111-1111-4111-8111-111111111111',userId='22222222-2222-4222-8222-222222222222',u={companyId,userId,product:'business',role:'reviewer'};
assert(specializedReader(u,'hr'));assert(!specializedReader({...u,product:'portal'},'hr'));
function fake(rows){const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return{rows:sql.includes('pg_class')?[{n:1}]:sql.includes('bool_or')?[{unsafe:false}]:rows};}};}
const f=fake([{action:'payroll_read',active_count:0,employee_id:'NE PAS EXPOSER'}]);const x=await specializedRead(f,u,{domain:'hr',view:'scope'});assert.deepEqual(x.rows,[{action:'payroll_read',active_count:0,status:'Vérification dédiée nécessaire'}]);assert.equal(f.calls[2][1][3],userId);assert.match(f.calls[2][0],/company_id=\$1 and subject_id=\$4/);assert.match(f.calls[2][0],/distinct on\(action,employee_id\)/);
await assert.rejects(specializedRead(fake([{action:'payroll_read',active_count:-1}]),u,{domain:'hr',view:'scope'}),/habilitation_incoherente/);
const sql=fs.readFileSync(new URL('../db/int06a-hr-access-preview.sql',import.meta.url),'utf8');assert.match(sql,/subject_id=nullif\(current_setting\('app.user_id'/);assert.match(sql,/author_id<>subject_id/);assert.match(sql,/approver_id<>subject_id/);assert.doesNotMatch(sql,/grant\s+(insert|update|delete|all)/i);assert.doesNotMatch(sql,/^grant\s+[^;]*(author_id|approver_id)/im);
console.log('INT-06A habilitations RH : sujet isolé, auto-attribution refusée, agrégats sans dossiers OK');
