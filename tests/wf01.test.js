import assert from 'node:assert/strict';
import {actor,id,fixture} from './helpers/preview.mjs';
import {operation} from '../api/_lib/modules/index.js';
await fixture(async(db,as)=>{
  const a=actor(11),b=actor(12),r=actor(13,'reviewer'),record=id(101);
  const {today,due}=(await db.query("select current_date::text today,(current_date+3)::text due")).rows[0];
  await db.query("insert into records(id,company_id,module,form,status,created_by) values($1,$2,'crm','Prospects','En attente validation',$3)",[record,id(1),id(14)]);
  async function publish(kind,data,version=0){
    const p=(await as(a,c=>operation(c,a,kind,'propose',{version,data}))).record;
    return as(b,c=>operation(c,b,kind,'approve',{code:p.code,version:p.version}));
  }
  await publish('reminder_limit',{days:4});
  await publish('review_request',{record,due});
  await publish('reminder_queue',{record,due});
  await assert.rejects(publish('reminder_queue',{record,due},2),/deja_en_file/);
  await assert.rejects(publish('notice_queue',{record,event:'validation'}),/evenement_absent/);
  await publish('notice_queue',{record,event:'échéance'});
  await assert.rejects(publish('circuit',{record,due,reviewer:id(14)}),/conflit_interets/);
  await publish('circuit',{record,due,reviewer:a.userId});
  const approve=u=>as(u,c=>c.query("update records set status='Validé',row_version=row_version+1 where id=$1 returning id,status",[record]));
  await assert.rejects(approve(b),e=>e.code==='42501');
  await assert.rejects(publish('delegation',{record,reviewer:a.userId,delegate:id(22),from:today,due}),/controleur_refuse/);
  await publish('delegation',{record,reviewer:a.userId,delegate:r.userId,from:today,due});
  assert.deepEqual((await approve(r)).rows,[{id:record,status:'Validé'}]);
  assert.equal((await as(b,c=>c.query('select * from workflow_queue'))).rows.length,2);
  assert.equal((await as(actor(21),c=>c.query('select * from workflow_queue'))).rows.length,0);
});
console.log('WF01 — affectation, restriction, délégation, file interne, échéance et unicité');
