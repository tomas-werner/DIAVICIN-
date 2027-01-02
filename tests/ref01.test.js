import assert from 'node:assert/strict';
import {actor,fixture} from './helpers/preview.mjs';
import {operation} from '../api/_lib/modules/index.js';

await fixture(async(db,as)=>{
 const a=actor(11),b=actor(12),other=actor(21);
 const run=(u,k,act='list',input={})=>as(u,c=>operation(c,u,k,act,input));
 const dates={from:'2027-01-01',to:'2027-12-31'};
 async function publish(k,value,version=0){
   const data={...dates,...value};
   const {record:p}=await run(a,k,'propose',{data,version});
   const review={code:p.code,version:p.version};
   await assert.rejects(run(a,k,'approve',review),/revue_refusee/);
   await assert.rejects(run(other,k,'approve',review),/version_obsolete/);
   const {record:r}=await run(b,k,'approve',review);
   assert.equal(r.phase,'approved');
   await assert.rejects(run(b,k,'approve',review),/version_obsolete/);
   assert.equal((await run(other,k)).rows.length,0);
 }
 const unit={code:'FICTIF-U',type:'pièce'};
 const item={code:'FICTIF-I',type:'article',unit:unit.code};
 await assert.rejects(publish('item',item),/unite_absente/);
 await publish('unit',unit);await publish('item',item);
 await assert.rejects(publish('unit',{...unit,to:'2027-06-30'},2),/unite_utilisee/);
 await publish('site',{code:'FICTIF-S',type:'agence',city:'FICTIF-C'});
 await publish('bank_ref',{code:'FICTIF-B',type:'banque',currency:'MAD'});
 await publish('tax',{code:'FICTIF-T',currency:'MAD',basisPoints:17});
 const party={code:'FICTIF-P',type:'client',identity:'FICTIF-ID'};
 await publish('party',party);await publish('party',party,2);
 await assert.rejects(publish('party',{...party,code:'FICTIF-Q'}),/tiers_en_double/);
 await publish('party',{...party,code:'FICTIF-Q',identity:'FICTIF-ID2'});
 await publish('merge',{code:party.code,target:'FICTIF-Q'});
 await assert.rejects(publish('merge',{code:'FICTIF-Q',target:party.code}),/fusion_deja/);
 assert.equal((await run(b,'party')).rows.length,2);
 await assert.rejects(run({...a,product:'portal'},'party'),/operation_refusee/);
 await assert.rejects(as(a,c=>c.query('delete from business_events')),e=>e.code==='42501');
});
console.log('REF01 — 6 référentiels, versions, A/B, décisions distinctes, doublons, fusion et dépendances');
