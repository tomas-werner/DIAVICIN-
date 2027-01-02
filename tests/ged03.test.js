import assert from 'node:assert/strict';
import {actor,id,fixture} from './helpers/preview.mjs';
import {fixturePdf,inspectFixture,quarantine} from '../api/_lib/modules/ged.js';
import {ops03Store} from '../api/_lib/ops03-store.js';
const ref='FICTIF-FACTURE',pdf=fixturePdf(ref);
for(const fake of [Buffer.from('FICTIF'),Buffer.alloc(2049),pdf.subarray(0,-1)])assert.throws(()=>inspectFixture(fake,ref));
await fixture(async(db,as)=>{
 const a=actor(11),b=actor(12),doc=id(91);
 await db.query('insert into documents(company_id,id) values($1,$2)',[id(1),doc]);
 const data={document:doc,revision:1,ref,ocr:ref};
 const run=(u,act,input)=>as(u,c=>quarantine(c,u,act,input));
 const intent=()=>as(a,c=>ops03Store(c,a,'classification','create',{documentId:doc,version:1,category:'facture'}));
 for(const [i,ocr] of [ref,'FICTIF-ECART'].entries()){
   const document=id(91+i);
   if(i)await db.query('insert into documents(company_id,id) values($1,$2)',[id(1),document]);
   await db.query('insert into ged_document_versions(company_id,document_id,version,sha256) values($1,$2,1,$3)',[id(1),document,inspectFixture(pdf,ref)]);
   for(const u of [a,b])await db.query('insert into ged_review_scopes values($1,$2,1,$3,true)',[id(1),document,u.userId]);
   await assert.rejects(run(a,'propose',{version:0,data:{...data,document}}),/fichier_introuvable/);
   const direct=(hash,value)=>as(a,c=>c.query("insert into ged_quarantine(company_id,document_id,document_version,sha256,author_id,actor_id,ref,ocr,step,phase) values($1,$2,1,$3,$4,$4,$5,$5,1,'pending')",[id(1),document,hash,a.userId,value]));
   await assert.rejects(direct(inspectFixture(pdf,ref),ref),/quarantaine_octets_non_verifies/);
   await db.query('insert into ged_private_files(company_id,document_id,version,sha256,bytes) values($1,$2,1,$3,$4)',[id(1),document,inspectFixture(pdf,ref),pdf]);
   await assert.rejects(direct(inspectFixture(pdf,ref),'FICTIF-AUTRE'),/quarantaine_octets_non_verifies/);
   await assert.rejects(run(a,'propose',{version:0,data:{...data,document,ref:'FICTIF-AUTRE'}}),/pdf_invalide/);
   const p=await run(a,'propose',{version:0,data:{...data,document,ocr}});
   const decision={code:p.record.code,version:1};
   await assert.rejects(run(a,'approve',decision),/revue_document_refusee/);
   assert.equal((await run(actor(21),'list')).rows.length,0);
   assert.equal((await run(actor(13,'reviewer'),'list')).rows.length,0);
   if(!i){
     await assert.rejects(intent(),e=>e.code==='42501');
     assert.equal((await run(b,'approve',decision)).record.phase,'approved');
     assert.equal((await intent()).signaturePerformed,false);
   }else{
     await assert.rejects(run(b,'approve',decision),/ocr_a_corriger/);
     assert.equal((await run(b,'reject',decision)).record.phase,'rejected');
   }
 }
});
console.log('GED03 — PDF synthétique, taille, empreinte, quarantaine et revue humaine séparée');
