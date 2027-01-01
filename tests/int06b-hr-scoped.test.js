import assert from 'node:assert/strict';
import {specializedRead} from '../api/_lib/specialized-read.js';
const id='11111111-1111-4111-8111-111111111111',uid='22222222-2222-4222-8222-222222222222',u={companyId:id,userId:uid,role:'reviewer',product:'business'};
const fake=(rows,actions)=>({query:async(sql,params)=>{
 if(sql.includes('pg_class'))return {rows:[{n:1}]};if(sql.includes('bool_or'))return {rows:[{unsafe:false}]};
 assert.deepEqual(params,[id,50,0,uid,actions]);assert.match(sql,/company_id=\$1 and subject_id=\$4/);return {rows};
}}),q=view=>({domain:'hr',view});
let x=await specializedRead(fake([{action:'leave_review',active_count:1,employee_id:'NON'}],['leave_review']),u,q('leave_scope'));assert.deepEqual(x.rows,[{action:'leave_review',active_count:1,status:'Vérification dédiée nécessaire'}]);
x=await specializedRead(fake([{action:'payroll_prepare',active_count:0}],['payroll_prepare','payroll_approve']),u,q('payroll_prepare_scope'));assert.equal(x.rows[0].active_count,0);
for(const rows of [[{action:'payroll_read',active_count:1}],[{action:'leave_review',active_count:1},{action:'leave_review',active_count:1}]])await assert.rejects(specializedRead(fake(rows,['leave_review']),u,q('leave_scope')),/habilitation_incoherente/);
await assert.rejects(specializedRead(fake([],['leave_review']),{...u,product:'portal'},q('leave_scope')),/lecture_specialisee_refusee/);
console.log('INT-06B habilitations spécifiques : sujet, actions, doublons, aucun dossier OK');
