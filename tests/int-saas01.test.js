import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {saasStore,saasData} from '../api/_lib/saas-store.js';
const db=new PGlite({extensions:{pgcrypto}}),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int-saas01-preview','saas02-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const c of [1,2])await db.query("insert into companies(id,name) values($1,'FICTIF')",[id(c)]);
 for(const [n,t] of [[3,1],[4,2]]){
   await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','admin')",[id(n),'test'+n+'@example.invalid']);
   await db.query("insert into memberships values($1,$2,'admin')",[id(t),id(n)]);
 }
 await db.exec('set role diavicin_app');
 const a={companyId:id(1),userId:id(3),product:'saas',role:'admin'},b={...a,companyId:id(2),userId:id(4)};
 const run=async (u,view,action,data)=>{await db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[u.companyId,u.userId]);return saasStore(db,u,view,action,{data});};
 const t=(await run(a,'tenants','create',{code:'FICTIF-A',state:'draft'})).record;
 const p=(await run(a,'plans','create',{code:'FICTIF-GRATUIT',seat_limit:10})).record;assert.equal(p.price_cents,0);
 for(const [v,data] of Object.entries({subscriptions:{tenant_id:t.id,plan_id:p.id},support:{tenant_id:t.id,category:'technical'},consumption:{tenant_id:t.id,period:'2027-01',metric:'seats',declared_value:3},supervision:{tenant_id:t.id,component:'database',test_state:'simulated_ok'}})){
  const r=await run(a,v,'create',data);assert(r.simulation);assert.equal(r.billed,false);assert.equal(r.provisioned,false);assert.equal((await run(a,v,'list')).rows.length,1);assert.equal((await run(b,v,'list')).rows.length,0);
 }
 await assert.rejects(run(b,'subscriptions','create',{tenant_id:t.id,plan_id:p.id}),e=>e.code==='23503');
 await assert.rejects(run({...a,product:'business'},'tenants','list'),/saas_refuse/);
 await assert.rejects(run({...a,role:'reviewer'},'plans','list'),/saas_refuse/);
 assert.throws(()=>saasData('plans',{code:'FICTIF-PLAN',seat_limit:1,price_cents:100}),/champs_saas_invalides/);
 await db.query("select set_config('app.company_id','',false)");assert.equal((await db.query('select id from saas_test_tenants')).rows.length,0);
 console.log('INT-SAAS01 : six simulations typées, références A/B, rôle produit, prix zéro et absence de contexte OK');
}finally{await db.close()}
