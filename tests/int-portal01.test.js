import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {portalStore} from '../api/_lib/portal-store.js';
import {sessionTransaction} from '../api/_lib/session-store.js';
const db=new PGlite({extensions:{pgcrypto}}),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const u=(c,n)=>({companyId:id(c),userId:id(n),product:'portal',role:'editor'});
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int-auth02-sessions-preview','int-portal01-preview','port02-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const c of [1,2]){
  await db.query("insert into companies(id,name) values($1,'FICTIF')",[id(c)]);
  for(const n of [c*10+1,c*10+2]){
   await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','editor')",[id(n),'test'+n+'@example.invalid']);
   await db.query("insert into memberships values($1,$2,'editor')",[id(c),id(n)]);
  }
 }
 for(const [i,k] of ['buyer','tenant','coowner','supplier'].entries())await db.query("insert into portal_dossiers(company_id,id,subject_id,kind,external_ref,status,active) values($1,$2,$3,$4,$5,'En cours',true)",[id(1),id(100+i),id(11),k,'FICTIF-'+i]);
 await db.query("insert into portal_dossiers(company_id,id,subject_id,kind,external_ref,status,active) values($1,$2,$3,'buyer','FICTIF-TEMOIN','En cours',true)",[id(1),id(105),id(12)]);
 await db.query("insert into portal_dossiers(company_id,id,subject_id,kind,external_ref,status,active) values($1,$2,$3,'buyer','FICTIF-B','En cours',true)",[id(2),id(106),id(21)]);
 for(const [i,k] of ['buyer','tenant','coowner','supplier','buyer','buyer'].entries()){
  const [m,f]={buyer:['crm','Clients / acquéreurs'],tenant:['locatif','Baux'],coowner:['syndic','Copropriétaires'],supplier:['achats','Fournisseurs']}[k];
  const cid=id(i===5?2:1);
  await db.query("insert into records(id,company_id,module,form,status) values($1,$2,$3,$4,'Validé')",[id(300+i),cid,m,f]);
  await db.query('insert into portal_bindings values($1,$2,$3,$4,$5,1)',[cid,id(i<4?100+i:101+i),id(i<4?11:i===4?12:21),k,id(300+i)]);
 }
 await db.exec('set role diavicin_app');
 const run=async(actor,view,action,input={})=>{await db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[actor.companyId,actor.userId]);return portalStore(db,actor,view,action,input)};
 const a=u(1,11),other=u(1,12),b=u(2,21);
 for(const [i,k] of ['buyer','tenant','coowner','supplier'].entries())assert.equal((await run(a,k,'list')).rows[0].id,id(100+i));
 assert.equal((await run(other,'buyer','list')).rows[0].id,id(105));assert.equal((await run(b,'buyer','list')).rows[0].id,id(106));
 const req=await run(a,'requests','create',{dossierId:id(100),category:'document'});assert.equal(req.sent,false);
 for(const choice of [true,false])assert.equal((await run(a,'consents','create',{dossierId:id(100),purpose:'suivi_demande',choice})).record.choice,choice);
 assert.equal((await run(a,'consents','list')).rows.length,2);assert.equal((await run(other,'consents','list')).rows.length,0);
 await assert.rejects(run(other,'requests','create',{dossierId:id(100),category:'document'}),/dossier_refuse/);
 await assert.rejects(run(b,'requests','create',{dossierId:id(100),category:'document'}),/dossier_refuse/);
 await assert.rejects(run({...a,product:'business'},'buyer','list'),/portail_refuse/);
 await assert.rejects(run({...a,role:'viewer'},'requests','create',{dossierId:id(100),category:'document'}),/portail_refuse/);
 await db.query("select set_config('app.company_id','',false)");
 assert.equal((await db.query('select id from portal_dossiers')).rows.length,0);
 const result=await sessionTransaction({VERCEL_ENV:'preview'},a,()=>true,async(e,fn,opts)=>{assert.equal(opts.product,'portal');return {ok:true,result:await fn(db)}});
 assert(result.ok);
 console.log('INT-PORTAL01 : 4 types dossier, demandes, consentements/retrait, séparation produit/tenant/sujet OK');
}finally{await db.close()}
