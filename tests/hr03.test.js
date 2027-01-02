import assert from 'node:assert/strict';
import {actor,id,fixture} from './helpers/preview.mjs';
import {operation} from '../api/_lib/modules/index.js';
const ref='FICTIF-01',period='2027-01',start='2027-01-01',end='2027-01-31';
const data={employee:{ref,state:'active'},recruitment:{ref,stage:'candidate'},contract:{ref,category:'fixed',start,end},evaluation:{ref,period,state:'prepared'},training:{ref,course:'FICTIF-COURS',hours:3},leave:{ref,start,end,days:3},payroll_component:{ref,period,category:'earning',cents:100},payslip:{ref,period,gross:100,net:80},social:{ref,period,scheme:'CNSS',state:'prepared'},paid_leave:{ref,period,days:3},advance:{ref,period,cents:10},declaration:{ref,period,state:'prepared'}};

await fixture(async(db,as)=>{
 const a=actor(11),r=actor(12),employeeId=id(201);
 let n=400;
 async function grant(subject,action,active=true,version=1){
   await db.query(`insert into hr_access_grants(company_id,id,version,subject_id,employee_id,action,status,active,
     valid_from,valid_to,author_id,approver_id) values($1,$2,$3,$4,$5,$6,'Validé',$7,'2000-01-01','2099-12-31',$8,$9)`,
     [id(1),id(++n),version,subject.userId,employeeId,action,active,id(13),id(14)]);
 }
 for(const u of [a,r])for(const action of ['employee_read','leave_review','payroll_read',
   u===a?'employee_prepare':'employee_approve',u===a?'payroll_prepare':'payroll_approve'])await grant(u,action);
 const run=(u,k,action='list',input={})=>as(u,c=>operation(c,u,'hr_'+k,action,input));
 const propose=(u,k,d)=>run(u,k,'propose',{version:0,data:{...d,employeeId}});
 async function publish(k,d){
   const {record}=await propose(a,k,d);
   const args={version:1,code:record.code};
   await assert.rejects(run(a,k,'approve',args),/revue_rh_refusee/);
   const x=await run(r,k,'approve',args);
   assert.equal(x.record.phase,'approved');
   assert.equal((await run(actor(21),k)).rows.length,0);
   assert(!JSON.stringify(await run(r,k)).includes(employeeId));
 }
 await assert.rejects(propose(r,'employee',data.employee),e=>e.code==='42501');
 await assert.rejects(propose(a,'leave',{...data.leave,days:32}),/duree_invalide/);
 for(const [k,d] of Object.entries(data)){
   if(k==='payslip'){
     await assert.rejects(propose(a,k,d),/bulletin_non_rapproche/);
     await publish('payroll_component',{ref:'FICTIF-02',period,category:'employee_deduction',cents:20});
   }
   await publish(k,d);
 }
 await grant(r,'payroll_read',false,2);
 assert.equal((await run(r,'payslip')).rows.length,0);
 assert.equal((await run(r,'employee')).rows.length,1);
});
console.log('HR03 — 12 actes, séparation RH/paie, rapprochement, révocation et A/B');
