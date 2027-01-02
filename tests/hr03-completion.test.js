import assert from 'node:assert/strict';
import {fixture,actor,id} from './helpers/preview.mjs';
import {operation} from '../api/_lib/modules/index.js';
await fixture(async(db,as)=>{
 const a=actor(11),b=actor(12),r=actor(13,'reviewer'),reviewer=actor(16,'reviewer'),x=actor(21),employee=id(880);
 await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','reviewer')",[reviewer.userId,reviewer.email]);
 await db.query("insert into memberships values($1,$2,'reviewer')",[reviewer.companyId,reviewer.userId]);
 const dates=(await db.query("select current_date::text as f,(current_date+30)::text as t")).rows[0];
 const run=(u,k,act,input)=>as(u,c=>operation(c,u,k,act,input));
 const grant=async(permission,state='grant',version=0,who=r)=>{
  const data={subject:who.userId,employee,permission,state,from:dates.f,to:dates.t};
  const p=(await run(a,'hr_grant','propose',{data,version})).record;
  await assert.rejects(run(r,'hr_grant','approve',{code:p.code,version:p.version}),/operation_refusee/);
  await run(b,'hr_grant','approve',{code:p.code,version:p.version});
 };
 const data={employeeId:employee,ref:'FICTIF-EMP',state:'active'};
 await assert.rejects(run(r,'hr_employee','propose',{data,version:0}));
 await grant('employee_read');await grant('employee_prepare');
 await grant('employee_read','grant',0,reviewer);await grant('employee_approve','grant',0,reviewer);
 const p=(await run(r,'hr_employee','propose',{data,version:0})).record;
 assert(!JSON.stringify(await run(r,'hr_employee','list',{})).includes(employee));
 assert.equal((await run(reviewer,'hr_employee','approve',{code:p.code,version:p.version})).record.phase,'approved');
 assert.equal((await run(x,'hr_employee','list',{})).rows.length,0);
 await grant('employee_prepare','revoke',2);
 await assert.rejects(run(r,'hr_employee','propose',{data:{...data,ref:'FICTIF-EMP2'},version:0}));
 assert.equal((await as(r,c=>c.query("select active from hr_access_grants where action='employee_prepare' order by version desc limit 1"))).rows[0].active,false);
});
console.log('HR03 attribution/révocation de portée synthétique sous deux administrateurs et contrôle runtime');
