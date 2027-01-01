import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {ops03Store} from '../api/_lib/ops03-store.js';
import {encryptedFixtureRestore} from '../tools/encrypted-fixture-backup.mjs';
const proof=await encryptedFixtureRestore();assert.equal(proof.restore_verified,true);assert.equal(proof.record_count,2);
const db=new PGlite({extensions:{pgcrypto}}),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int09b-ged-versions-preview','int-ops03-ged-backup-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const c of [1,2]){
  await db.query("insert into companies(id,name) values($1,'FICTIF')",[id(c)]);
  for(const n of [c*10+1,c*10+2]){
   await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','admin')",[id(n),'test'+n+'@example.invalid']);
   await db.query("insert into memberships values($1,$2,'admin')",[id(c),id(n)]);
  }
  await db.query('insert into documents(company_id,id) values($1,$2)',[id(c),id(100+c)]);
  await db.query('insert into ged_document_versions(company_id,document_id,version,sha256) values($1,$2,1,$3)',[id(c),id(100+c),'1'.repeat(64)]);
  await db.query('insert into ged_review_scopes values($1,$2,1,$3,true)',[id(c),id(100+c),id(c*10+1)]);
 }
 await db.query('insert into backup_test_manifests(company_id,id,method,restore_verified,record_count,duration_ms) values($1,$2,$3,$4,$5,$6)',[id(1),id(200),proof.method,proof.restore_verified,proof.record_count,proof.duration_ms]);
 await db.exec('set role diavicin_app');
 const u=(c,n)=>({companyId:id(c),userId:id(n),role:'admin',product:'business'});
 const run=async(a,k,act,input={})=>{await db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[a.companyId,a.userId]);return ops03Store(db,a,k,act,input)};
 const a=u(1,11),b=u(2,21),other=u(1,12);
 assert.equal((await run(a,'backup','list')).rows[0].restore_verified,true);assert.deepEqual((await run(b,'backup','list')).rows,[]);
 await assert.rejects(run({...a,role:'reviewer'},'backup','list'),/operation_refusee/);
 assert.equal((await run(a,'classification','list')).scopes[0].document_id,id(101));
 assert.equal((await run(a,'classification','create',{documentId:id(101),version:1,category:'contrat'})).operationPerformed,false);
 const sig=await run(a,'signature_intent','create',{documentId:id(101),version:1});assert.equal(sig.signaturePerformed,false);assert(sig.humanReviewRequired);
 assert.equal((await run(a,'signature_intent','list')).rows.length,1);
 await assert.rejects(run(other,'classification','create',{documentId:id(101),version:1,category:'contrat'}),/document_hors_perimetre/);
 await assert.rejects(run(b,'signature_intent','create',{documentId:id(101),version:1}),/document_hors_perimetre/);
 assert.deepEqual((await run(other,'signature_intent','list')).rows,[]);
 await assert.rejects(run(a,'signature_intent','create',{documentId:id(101),version:1,category:'contrat'}),/intention_ged_invalide/);
 console.log('INT-OPS03 : sauvegarde PGlite AES-GCM restaurée, manifeste A/B, classification et intention signature sous périmètre OK');
}finally{await db.close()}
