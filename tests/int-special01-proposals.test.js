import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {proposalStore,validateProposal,proposalDefinitions} from '../api/_lib/specialized-proposals.js';
const db=new PGlite({extensions:{pgcrypto}}),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const u=(c,n)=>({companyId:id(c),userId:id(n),product:'business',role:'admin'});
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int-special01-proposals-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const c of [1,2]){
  await db.query("insert into companies(id,name) values($1,'FICTIF')",[id(c)]);
  for(const n of [c*10+1,c*10+2]){
   await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF','admin')",[id(n),'test'+n+'@example.invalid']);
   await db.query("insert into memberships values($1,$2,'admin')",[id(c),id(n)]);
  }
  await db.query("insert into records(id,company_id,module,form) values($1,$2,'crm','Prospects')",[id(100+c),id(c)]);
 }
 await db.exec('set role diavicin_app');
 const run=async(actor,kind,action,input={})=>{await db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[actor.companyId,actor.userId]);return proposalStore(db,actor,kind,action,input)};
 const a=u(1,11),r=u(1,12),b=u(2,21);
 const data={settings:{parameter:'delai_relance_jours',value:15},establishment:{code:'FICTIF-AGENCE',kind:'agence',cityCode:'FICTIF-VILLE'},bank:{code:'FICTIF-BANQUE',kind:'banque',currency:'MAD'},reminder:{recordId:id(101),delayDays:5,channel:'interne'},notification:{recordId:id(101),event:'validation',channel:'interne'}};
 for(const kind of Object.keys(proposalDefinitions())){
  const p=(await run(a,kind,'create',{data:data[kind]})).record;
  assert.equal(p.status,'Brouillon');assert.equal((await run(b,kind,'list')).rows.length,0);
  const edit=(await run(a,kind,'edit',{id:p.id,version:1,data:data[kind]})).record;assert.equal(edit.version,2);
  await assert.rejects(run(a,kind,'submit',{id:p.id,version:1}),/version_obsolete/);
  const sub=(await run(a,kind,'submit',{id:p.id,version:2})).record;
  await assert.rejects(run(a,kind,'approve',{id:p.id,version:sub.version}),/transition_proposition_refusee/);
  const approved=await run(r,kind,'approve',{id:p.id,version:sub.version});assert.equal(approved.record.status,'Validé');assert.equal(approved.effective,false);
  assert.equal((await run(a,kind,'list')).rows[0].version,4);
 }
 await assert.rejects(run(b,'reminder','create',{data:data.reminder}),/source_non_autorisee/);
 await assert.rejects(run({...a,product:'portal'},'bank','list'),/proposition_refusee/);
 assert.throws(()=>validateProposal('settings',{parameter:'secret',value:'interdit'}),/valeur_proposition_invalide/);
 assert.throws(()=>validateProposal('bank',{...data.bank,iban:'FICTIF'}),/champs_proposition_invalides/);
 await assert.rejects(db.query('update specialized_proposals set status=status'),e=>e.code==='42501');
 console.log('INT-SPECIAL01 : 5 contrats typés, création/édition/soumission/revue, A/B, version et refus de mutation OK');
}finally{await db.close()}
