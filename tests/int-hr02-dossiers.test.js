import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {hrTestRead,validHrFixture} from '../api/_lib/hr-test-read.js';
const db=new PGlite({extensions:{pgcrypto}}),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const ref='FICTIF-01',period='2027-01',start='2027-01-01',end='2027-01-31';
const data={employee:{ref,state:'active'},recruitment:{ref,stage:'candidate'},contract:{ref,category:'fixed',start,end},evaluation:{ref,period,state:'prepared'},training:{ref,course:'FICTIF-COURS',hours:3},leave:{ref,start,end,days:3},payroll_component:{ref,period,category:'earning',cents:100},payslip:{ref,period,gross:100,net:80},social:{ref,period,scheme:'CNSS',state:'prepared'},paid_leave:{ref,period,days:3},advance:{ref,period,cents:10},declaration:{ref,period,state:'prepared'}};
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int06a-hr-access-preview','int-hr02-dossiers-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const c of [1,2]){
  await db.query("insert into companies(id,name) values($1,'FICTIF')",[id(c)]);
  for(const n of [c*10+1,c*10+2,c*10+3,c*10+4]){
   await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','reviewer')",[id(n),'test'+n+'@example.invalid']);
   await db.query("insert into memberships values($1,$2,'reviewer')",[id(c),id(n)]);
  }
  for(const [i,action] of ['employee_read','leave_review','payroll_read'].entries())await db.query("insert into hr_access_grants(company_id,id,version,subject_id,employee_id,action,status,active,valid_from,valid_to,author_id,approver_id) values($1,$2,1,$3,$4,$5,'Validé',true,'2000-01-01','2099-12-31',$6,$7)",[id(c),id(100+c*10+i),id(c*10+1),id(200+c),action,id(c*10+2),id(c*10+3)]);
  for(const [i,[kind,d]] of Object.entries(data).entries())await db.query("insert into hr_test_dossiers(company_id,id,employee_id,kind,version,data,status,synthetic) values($1,$2,$3,$4,1,$5::jsonb,'Brouillon',true)",[id(c),id(300+c*20+i),id(200+c),kind,JSON.stringify(d)]);
 }
 await db.query("insert into hr_access_grants(company_id,id,version,subject_id,employee_id,action,status,active,valid_from,valid_to,author_id,approver_id) values($1,$2,2,$3,$4,'payroll_read','Validé',false,'2000-01-01','2099-12-31',$5,$6)",[id(2),id(122),id(21),id(202),id(22),id(23)]);
 await db.exec('set role diavicin_app');
 const u=(c,n)=>({companyId:id(c),userId:id(n),role:'reviewer',product:'business'});
 const run=async(actor,kind)=>{await db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[actor.companyId,actor.userId]);return hrTestRead(db,actor,kind)};
 for(const [kind,d] of Object.entries(data)){const a=await run(u(1,11),kind);assert.deepEqual(a.rows[0].data,d);assert(!('employee_id' in a.rows[0]));assert.equal((await run(u(1,14),kind)).rows.length,0);}
 assert.equal((await run(u(2,21),'payslip')).rows.length,0);
 assert.equal((await run(u(2,21),'employee')).rows.length,1);
 assert.equal(validHrFixture('payslip',{...data.payslip,net:101}),false);
 assert.equal(validHrFixture('contract',{...data.contract,start:'2027-02-30'}),false);
 await assert.rejects(run({...u(1,11),product:'portal'},'employee'),/dossier_rh_refuse/);
 await db.query("select set_config('app.company_id','',false)");assert.equal((await db.query('select version from hr_test_dossiers')).rows.length,0);
 console.log('INT-HR02 : 12 dossiers synthétiques, portée propre, révocation, types et confidentialité OK');
}finally{await db.close()}
