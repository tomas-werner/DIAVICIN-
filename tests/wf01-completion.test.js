import assert from 'node:assert/strict';
import {fixture,actor,id} from './helpers/preview.mjs';
import {operation} from '../api/_lib/modules/index.js';
await fixture(async(db,as)=>{
 const a=actor(11),b=actor(12),r=actor(13,'reviewer'),x=actor(21),record=id(80);
 await db.query("insert into records(id,company_id,module,form,status,created_by) values($1,$2,'crm','Prospects','Validé',$3)",[record,a.companyId,id(14)]);
 const run=(u,k,act,input)=>as(u,c=>operation(c,u,k,act,input));
 const p=(await run(a,'notice_queue','propose',{data:{record,event:'validation'},version:0})).record;
 await run(b,'notice_queue','approve',{code:p.code,version:p.version});
 const list=u=>run(u,'workflow_inbox','list',{});
 const row=(await list(r)).rows[0];assert(row.ack);
 const read={code:row.code,version:row.version};
 await assert.rejects(run(x,'workflow_inbox','acknowledge',read),/notification_introuvable/);
 await run(r,'workflow_inbox','acknowledge',read);await run(r,'workflow_inbox','acknowledge',read);
 assert.equal((await list(r)).rows[0].ack,false);assert.equal((await list(b)).rows[0].ack,true);
 assert.equal((await list(x)).rows.length,0);
 assert.equal((await db.query("select count(*)::int n from workflow_receipts")).rows[0].n,1);
});
console.log('WF01 accusé de lecture personnel, idempotent, isolé et persistant');
