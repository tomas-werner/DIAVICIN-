import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {specializedRead} from '../api/_lib/specialized-read.js';
const db=new PGlite({extensions:{pgcrypto}});
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const sha=n=>String(n).repeat(64);
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int09b-ged-versions-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const [company,doc] of [[id(1),id(3)],[id(2),id(4)]]){
  await db.query("insert into companies(id,name) values($1,'FICTIF')",[company]);
  await db.query("insert into documents(id,company_id) values($1,$2)",[doc,company]);
  await db.query("insert into ged_document_versions(company_id,document_id,version,sha256) values($1,$2,1,$3)",[company,doc,sha(1)]);
 }
 await db.query("insert into ged_document_versions(company_id,document_id,version,sha256,previous_version,previous_sha256) values($1,$2,2,$3,1,$4)",[id(1),id(3),sha(2),sha(1)]);
 await assert.rejects(db.query("insert into ged_document_versions(company_id,document_id,version,sha256) values($1,$2,1,$3)",[id(2),id(3),sha(2)]),e=>e.code==='23503');
 await assert.rejects(db.query("insert into ged_document_versions(company_id,document_id,version,sha256,previous_version,previous_sha256) values($1,$2,3,$3,2,$4)",[id(1),id(3),sha(3),sha(9)]),e=>e.code==='23503');
 await assert.rejects(db.query("update ged_document_versions set version=version"),e=>e.code==='42501');
 await db.exec('set role diavicin_app');
 const run=async n=>{const companyId=id(n);await db.query("select set_config('app.company_id',$1,false)",[companyId]);return specializedRead(db,{companyId,userId:id(6),role:'reviewer',product:'business'},{domain:'ged_versions',view:'versions'})};
 assert.deepEqual((await run(1)).rows.map(r=>[r.version,r.document_count]),[[1,1],[2,1]]);
 assert.deepEqual((await run(2)).rows.map(r=>[r.version,r.document_count]),[[1,1]]);
 await db.query("select set_config('app.company_id','',false)");
 assert.equal((await db.query('select version from ged_document_versions')).rows.length,0);
 await assert.rejects(db.query('select sha256 from ged_document_versions'),e=>e.code==='42501');
 await assert.rejects(db.query("delete from ged_document_versions"),e=>e.code==='42501');
 console.log('INT-09B GED versions : chaîne, FK tenant, append-only, RLS et projection limitée OK');
}finally{await db.close()}
