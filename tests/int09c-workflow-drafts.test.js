import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {specializedRead} from '../api/_lib/specialized-read.js';
const db=new PGlite({extensions:{pgcrypto}});
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int09c-workflow-review-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const c of [1,2]){
  await db.query("insert into companies(id,name) values($1,'FICTIF')",[id(c)]);
  for(const n of [1,2,3,4].map(n=>10*c+n)){
   await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','reviewer')",[id(n),'fictif'+n+'@example.invalid']);
   await db.query("insert into memberships values($1,$2,'reviewer')",[id(c),id(n)]);
  }
  await db.query("insert into workflow_circuit_drafts(company_id,id,version,module,form,transition,reviewer_role,author_id,status) values($1,$2,1,'crm','Prospects','approve','reviewer',$3,'Brouillon')",[id(c),id(30+c),id(c*10+1)]);
  await db.query("insert into workflow_delegation_drafts(company_id,id,version,from_id,to_id,author_id,module,form,action,valid_from,valid_to,cap_cents,status) values($1,$2,1,$3,$4,$3,'crm','Prospects','approve','2000-01-01','2099-12-31',100,'Brouillon')",[id(c),id(40+c),id(10*c+1),id(10*c+2)]);
 }
 await db.query("insert into workflow_delegation_drafts(company_id,id,version,from_id,to_id,author_id,module,form,action,valid_from,valid_to,cap_cents,status,previous_version) values($1,$2,2,$3,$4,$3,'crm','Prospects','approve','2000-01-01','2099-12-31',100,'Révoqué',1)",[id(1),id(41),id(11),id(12)]);
 await assert.rejects(db.query("insert into workflow_delegation_drafts(company_id,id,version,from_id,to_id,author_id,module,form,action,valid_from,valid_to,cap_cents,status) values($1,$2,1,$3,$3,$3,'crm','Prospects','approve','2000-01-01','2099-12-31',100,'Brouillon')",[id(1),id(99),id(11)]),e=>e.code==='23514');
 await assert.rejects(db.query("insert into workflow_delegation_drafts(company_id,id,version,from_id,to_id,author_id,module,form,action,valid_from,valid_to,cap_cents,status,previous_version) values($1,$2,3,$3,$4,$3,'crm','Prospects','approve','2000-01-01','2099-12-31',100,'Brouillon',2)",[id(1),id(41),id(11),id(13)]),e=>e.code==='23503');
 await db.exec('set role diavicin_app');
 const run=async(c,n,domain,view)=>{await db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[id(c),id(n)]);return specializedRead(db,{companyId:id(c),userId:id(n),role:'reviewer',product:'business'},{domain,view})};
 const a=await run(1,11,'workflow_delegations','delegations'),b=await run(2,21,'workflow_delegations','delegations');
 assert.equal(a.rows[0].status,'Révoqué');assert.equal(b.rows[0].status,'Brouillon');assert.equal(a.rows[0].draft_count,1);assert(!('from_id' in a.rows[0]));
 assert.deepEqual((await run(1,13,'workflow_delegations','delegations')).rows,[]);
 assert.equal((await run(1,13,'workflow_circuits','circuits')).rows[0].draft_count,1);
 await db.query("select set_config('app.company_id','',false)");
 assert.equal((await db.query('select version from workflow_circuit_drafts')).rows.length,0);
 await assert.rejects(db.query('select from_id from workflow_delegation_drafts'),e=>e.code==='42501');
 console.log('INT-09C workflow : séparation tenant/sujet, révocation dernière version, aucune permission effective OK');
}finally{await db.close()}
