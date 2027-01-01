import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {financeRead,financeViews} from '../api/_lib/finance-read.js';
import {specializedRead,domainConfig} from '../api/_lib/specialized-read.js';
import {withDb} from '../api/_lib/db.js';
import {createRecord,listRecords,updateRecord} from '../api/_lib/record-store.js';
const db=new PGlite({extensions:{pgcrypto}});
const files=['schema','rls-force-proof','erp01b-preview','erp01d-preview-update','erp02a-journal-preview','erp05a-immobilier-preview','int02a-finance-read-preview','int03a-master-preview','int04a-immobilier-read-preview','int05a-kpi-bindings-preview','int06a-hr-access-preview','int08a-ged-read-preview'];
try{
 for(const name of files)await db.exec(readFileSync(new URL('../db/'+name+'.sql',import.meta.url),'utf8'));
 const id=i=>'00000000-0000-4000-8000-'+String(i).padStart(12,'0');
 const users=[1,2].map(i=>({role:'admin',product:'business',companyId:id(i),userId:id(i+2),email:'test'+i+'@example.invalid'}));
 for(const u of users){
  await db.query("insert into companies(id,name) values($1,'TEST')",[u.companyId]);
  await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'TEST','admin')",[u.userId,u.email]);
  await db.query("insert into memberships values($1,$2,'admin')",[u.companyId,u.userId]);
  await db.query("insert into finance_periods values($1,'TEST','2026-01-01','2026-12-31','Ouverte')",[u.companyId]);
 }
 for(const [i,u] of users.entries()){
  const item=id(10+i),approver=id(20+i);
  await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'TEST','reviewer')",[approver,'reviewer'+i+'@example.invalid']);
  await db.query("insert into memberships values($1,$2,'reviewer')",[u.companyId,approver]);
  const author=id(30+i),employee=id(40+i);
  await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'TEST','admin')",[author,'author'+i+'@example.invalid']);
  await db.query("insert into memberships values($1,$2,'admin')",[u.companyId,author]);
  await db.query("insert into hr_access_grants(company_id,id,version,subject_id,employee_id,action,status,active,valid_from,valid_to,author_id,approver_id) values($1,$2,1,$3,$4,'leave_review','Validé',true,'2000-01-01','2099-12-31',$5,$6)",[u.companyId,id(50+i),u.userId,employee,author,approver]);
  if(i===1)await db.query("insert into hr_access_grants(company_id,id,version,subject_id,employee_id,action,status,active,valid_from,valid_to,author_id,approver_id) values($1,$2,2,$3,$4,'leave_review','Validé',false,'2000-01-01','2099-12-31',$5,$6)",[u.companyId,id(50+i),u.userId,employee,author,approver]);
  for(const version of [1,2])await db.query("insert into trade_items(company_id,id,version,code,label,unit,active,status,author_id,approver_id) values($1,$2,$3,'TEST','TEST',$4,true,'Validé',$5,$6)",[u.companyId,item,version,version===1?'ANCIEN':i===0?'TEST-A':'TEST-B',u.userId,approver]);
 }
 await db.query("insert into documents(company_id,ocr_status) values($1,'a_verifier'),($1,'a_verifier'),($2,'rejete')",[users[0].companyId,users[1].companyId]);
 await db.query("insert into records(company_id,module,form,status) values($1,'crm','Réclamations','Rejeté'),($2,'crm','Réclamations','Annulé'),($1,'paie','Bulletins','Rejeté')",[users[0].companyId,users[1].companyId]);
 await db.exec('set role diavicin_app');
 const client={query:async(...args)=>{try{return await db.query(...args)}catch(e){console.error(e.message);throw e}},end:async()=>{}};
 const run=(user,fn)=>withDb({DATABASE_URL:'fixture',VERCEL_ENV:'preview',DIAVICIN_DB_PREVIEW_ENABLED:'1'},fn,{user,connect:async()=>client});
 const [a,b]=users,scope={module:'crm',form:'Prospects'},data={Référence:'TEST',Libellé:'Fictif'};
 const created=await run(a,c=>createRecord(c,a,{...scope,data}));assert(created.ok,created.error);
 const edit=await run(a,c=>updateRecord(c,a,{id:created.result.record.id,version:1,data:{...data,Libellé:'Modifié'}}));assert(edit.ok,edit.error);
 assert.equal((await run(a,c=>listRecords(c,a,scope))).result.records[0].data.Libellé,'Modifié');
 assert.equal((await run(b,c=>listRecords(c,b,scope))).result.records.length,0);
 assert.equal((await db.query('select * from records')).rows.length,0);
 const auditA=await run(a,c=>specializedRead(c,a,{domain:'audit',view:'actions'}));
 const auditB=await run(b,c=>specializedRead(c,b,{domain:'audit',view:'actions'}));
 assert(auditA.ok);assert(auditB.ok);assert.deepEqual(auditA.result.rows,[{action:'record.create',event_count:1},{action:'record.update',event_count:1}]);assert.deepEqual(auditB.result.rows,[]);
 const gedA=await run(a,c=>specializedRead(c,a,{domain:'ged',view:'ocr_review'}));
 const gedB=await run(b,c=>specializedRead(c,b,{domain:'ged',view:'ocr_review'}));
 assert(gedA.ok);assert(gedB.ok);assert.equal(gedA.result.rows[0].document_count,2);assert.equal(gedA.result.rows[0].ocr_status,'a_verifier');assert.equal(gedB.result.rows[0].document_count,1);assert.equal(gedB.result.rows[0].ocr_status,'rejete');
 const exA=await run(a,c=>specializedRead(c,a,{domain:'workflow',view:'exceptions'}));
 const exB=await run(b,c=>specializedRead(c,b,{domain:'workflow',view:'exceptions'}));
 assert(exA.ok);assert(exB.ok);assert.deepEqual(exA.result.rows,[{module:'crm',form:'Réclamations',status:'Rejeté',pending_count:1}]);assert.deepEqual(exB.result.rows,[{module:'crm',form:'Réclamations',status:'Annulé',pending_count:1}]);
 const scanA=await run(a,c=>specializedRead(c,a,{domain:'ged',view:'scan_queue'}));
 const scanB=await run(b,c=>specializedRead(c,b,{domain:'ged',view:'scan_queue'}));
 assert(scanA.ok);assert(scanB.ok);assert.equal(scanA.result.rows[0].document_count,2);assert.deepEqual(scanB.result.rows,[]);
 const leaveA=await run(a,c=>specializedRead(c,a,{domain:'hr',view:'leave_scope'}));
 const leaveB=await run(b,c=>specializedRead(c,b,{domain:'hr',view:'leave_scope'}));
 assert(leaveA.ok);assert(leaveB.ok);assert.equal(leaveA.result.rows[0].active_count,1);assert.equal(leaveB.result.rows[0].active_count,0);
 const unitsA=await run(a,c=>specializedRead(c,a,{domain:'master',view:'units'}));
 const unitsB=await run(b,c=>specializedRead(c,b,{domain:'master',view:'units'}));
 assert(unitsA.ok);assert(unitsB.ok);assert.equal(unitsA.result.rows.length,1);assert.equal(unitsB.result.rows.length,1);assert.equal(unitsA.result.rows[0].unit,'TEST-A');assert.equal(unitsB.result.rows[0].unit,'TEST-B');assert.equal(unitsA.result.rows[0].item_count,1);
 for(const view of financeViews()){
  const x=await run(a,c=>financeRead(c,a,{view,...(['balance','lettering'].includes(view)?{period:'TEST'}:{})}));assert(x.ok,view+' '+x.error);
 }
 for(const domain of ['master','property','bi','hr','admin','workflow','ged'])for(const view of Object.keys(domainConfig(domain).views)){
  const x=await run(a,c=>specializedRead(c,a,{domain,view}));assert(x.ok,view+' '+x.error);
  if(domain==='bi')assert.equal(x.result.rows.length,50);
 }
 console.log('SQL embarqué • migrations, création, modification, relecture A/B, consultations INT-02 à INT-07 OK');
}finally{await db.close()}
