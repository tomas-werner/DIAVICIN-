import assert from 'node:assert/strict';
import {actor,id,fixture} from './helpers/preview.mjs';
import {operation} from '../api/_lib/modules/index.js';
import {registerSession,touchSession} from '../api/_lib/session-store.js';

await fixture(async(db,as)=>{
  const a=actor(11),b=actor(12),subject=actor(14,'editor'),visitor=actor(13,'reviewer');
  const run=(u,action,input,kind='revoke')=>as(u,c=>operation(c,u,kind,action,input));
  const token={jti:id(90),iat:Date.now(),exp:0};token.exp=token.iat+28800000;
  await as(subject,c=>registerSession(c,subject,token));
  const touch=()=>as(subject,c=>touchSession(c,subject,token));
  assert(await touch());
  const data={subject:subject.userId,role:'editor'};
  await assert.rejects(run(visitor,'list'),/operation_refusee/);
  await assert.rejects(run({...a,mfa:false},'propose',{data,version:0}),/mfa_requise/);
  await assert.rejects(run(actor(21),'propose',{data,version:0}),/membre_refuse/);
  const {record}=await run(a,'propose',{data,version:0});
  const review={code:record.code,version:record.version};
  assert(await touch());
  for(const action of ['list','reject','approve'])
    await assert.rejects(run({...b,mfa:false},action,review),/mfa_requise/);
  await assert.rejects(run(a,'approve',review),/revue_refusee/);
  assert.equal((await run(b,'approve',review)).record.phase,'approved');
  assert.equal(await touch(),false);
  assert.equal((await as(subject,c=>c.query('select id from app_users'))).rows.length,0);
  await assert.rejects(as(subject,c=>registerSession(c,subject,{...token,jti:id(91)})),e=>e.code==='42501');
  assert.equal((await as(actor(24,'editor'),c=>c.query('select id from app_users'))).rows.length,1);
  await assert.rejects(run(a,'propose',{version:0,data:{days:91}},'reminder_limit'),/delai_invalide/);
  await assert.rejects(run(a,'propose',{version:0,data:{manifest:id(500),result:'accepté'}},'restore_review'),/restauration_non/);
});
console.log('ADM01 — avis, révocation effective, sessions existantes et nouvelles, société témoin');
