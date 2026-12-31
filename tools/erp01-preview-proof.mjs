// Recette PostgreSQL réelle uniquement sur base Preview dédiée et jetable, après autorisation.
// Ne se connecte jamais en dry-run. Les preuves commitées sont synthétiques et non sensibles.
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {validUuid} from '../api/_lib/auth.js';
import {withDb,DbError} from '../api/_lib/db.js';
import {createRecord,transitionRecord} from '../api/_lib/record-store.js';
import {verifyChain} from '../api/_lib/audit-chain.js';
export const CHECKS=['roles_rls_droits','creation_lot_A','validation_lot_A','creation_temoin_B','lecture_A_B','lecture_B_A','ecriture_A_B_refusee','ecriture_B_A_refusee','absence_contexte','double_reservation_un_commit','persistance_nouvelle_connexion','chaine_audit_tenant'];
function fixtureUser(u,role){
 return u&&validUuid(u.companyId)&&validUuid(u.userId)&&u.role===role&&u.product==='business'&&typeof u.email==='string'&&/^[a-z0-9._-]+@example\.invalid$/.test(u.email);
}
export function readiness(env={}){
 const fail=reason=>({ready:false,reason,connectionAttempted:false,checks:CHECKS});
 if(env.DIAVICIN_RECIPE_DISPOSABLE!=='yes'||env.DIAVICIN_DB_PREVIEW_ENABLED!=='1'||env.VERCEL_ENV!=='preview')return fail('preview_fictive_explicitement_autorisee_requise');
 if(!env.DATABASE_URL)return fail('database_url_absente');
 let users;try{users=JSON.parse(env.DIAVICIN_RECIPE_USERS_JSON||'null');}catch{return fail('fixtures_invalides');}
 if(!users||!fixtureUser(users.aEditor,'editor')||!fixtureUser(users.aReviewer,'reviewer')||!fixtureUser(users.bEditor,'editor'))return fail('fixtures_invalides');
 const {aEditor:a,aReviewer:r,bEditor:b}=users;
 if(a.companyId!==r.companyId||a.companyId===b.companyId||new Set([a.userId,r.userId,b.userId]).size!==3||new Set([a.email,r.email,b.email]).size!==3)return fail('fixtures_tenants_acteurs_non_distincts');
 return {ready:true,connectionAttempted:false,checks:CHECKS};
}
const requireCheck=(value,name)=>{if(!value)throw new Error(name);};
export async function runProof(env=process.env,{execute=false,db=withDb}={}){
 const pre=readiness(env);
 if(!execute||!pre.ready)return {...pre,executed:false,productionAuthorized:false};
 const {aEditor:a,aReviewer:r,bEditor:b}=JSON.parse(env.DIAVICIN_RECIPE_USERS_JSON);
 const run=randomUUID(),done=[];
 const tx=(u,fn)=>db(env,fn,{user:u});
 const expect=async(u,fn,name)=>{const x=await tx(u,fn);requireCheck(x.ok,name);return x.result;};
 try{
  const verified=await expect(a,async()=>true,'roles_rls_droits');requireCheck(verified,'roles_rls_droits');done.push('roles_rls_droits');
  const native={module:'stock',form:'Lots / unités',data:{Référence:'FICTIF-'+run,Libellé:'Lot fictif de recette'}};
  const lot=(await expect(a,c=>createRecord(c,a,native),'creation_lot_A')).record;done.push('creation_lot_A');
  const submitted=(await expect(a,c=>transitionRecord(c,a,{id:lot.id,version:lot.row_version,transition:'submit'}),'soumission_lot_A')).record;
  const approved=(await expect(r,c=>transitionRecord(c,r,{id:lot.id,version:submitted.row_version,transition:'approve'}),'validation_lot_A')).record;requireCheck(approved.status==='Validé','validation_lot_A');done.push('validation_lot_A');
  const witness=(await expect(b,c=>createRecord(c,b,{...native,data:{...native.data,Référence:'FICTIF-B-'+run}}),'creation_temoin_B')).record;done.push('creation_temoin_B');
  for(const [u,foreign,own,name] of [[a,witness.id,lot.id,'lecture_A_B'],[b,lot.id,witness.id,'lecture_B_A']]){
   const rows=await expect(u,async c=>(await c.query('select id from public.records where id=any($1::uuid[])',[[own,foreign]])).rows,name);
   requireCheck(rows.length===1&&rows[0].id===own,name);done.push(name);
  }
  for(const [u,foreign,name] of [[a,b,'ecriture_A_B_refusee'],[b,a,'ecriture_B_A_refusee']]){
   const result=await tx(u,async c=>{
    try{await c.query("insert into public.records(company_id,module,form,created_by,data,idempotency_key) values($1,'stock','Lots / unités',$2,'{}'::jsonb,$3)",[foreign.companyId,u.userId,run]);}
    catch(e){if(e.code==='42501')throw new DbError('rls_refus_attendu',403);throw new DbError('erreur_sql_non_equivalente',500);}
    throw new DbError('fuite_ecriture_rollback',500); // rollback même si anomalie
   });
   requireCheck(!result.ok&&result.error==='rls_refus_attendu',name);done.push(name);
  }
  const empty=await expect(a,async c=>{
   await c.query("select set_config('app.company_id','',true),set_config('app.user_id','',true)");
   return (await c.query('select count(*)::int as n from public.records')).rows[0].n;
  },'absence_contexte');requireCheck(empty===0,'absence_contexte');done.push('absence_contexte');
  const offer=i=>({module:'crm',form:'Réservations',lotId:lot.id,data:{Référence:'FICTIF-RES-'+run+'-'+i,Libellé:'Réservation fictive'}});
  const concurrent=await Promise.all([tx(a,c=>createRecord(c,a,offer(1))),tx(a,c=>createRecord(c,a,offer(2)))]);
  const winners=concurrent.filter(x=>x.ok),losers=concurrent.filter(x=>!x.ok);
  requireCheck(winners.length===1&&losers.length===1&&losers[0].status===409&&losers[0].error==='lot_deja_reserve','double_reservation_un_commit');done.push('double_reservation_un_commit');
  const winner=winners[0].result.record.id;
  const persistent=await expect(a,async c=>{
   const claim=(await c.query('select record_id from public.record_lot_claims where company_id=$1 and lot_id=$2',[a.companyId,lot.id])).rows;
   const rows=(await c.query("select id from public.records where company_id=$1 and module='crm' and form='Réservations' and data->>'Référence'=any($2::text[])",[a.companyId,[offer(1).data.Référence,offer(2).data.Référence]])).rows;
   return claim.length===1&&rows.length===1&&claim[0].record_id===winner&&rows[0].id===winner;
  },'persistance_nouvelle_connexion');requireCheck(persistent,'persistance_nouvelle_connexion');done.push('persistance_nouvelle_connexion');
  const audit=await expect(a,async c=>{
   const entries=(await c.query('select seq,prev_hash,hash,actor_id,action,at_iso,detail from public.audit_events where company_id=$1 order by seq',[a.companyId])).rows.map(x=>({seq:Number(x.seq),prevHash:x.prev_hash,hash:x.hash,actor:x.actor_id,tenantId:a.companyId,action:x.action,at:x.at_iso,detail:x.detail}));
   return entries.length>=4&&verifyChain(entries).ok;
  },'chaine_audit_tenant');requireCheck(audit,'chaine_audit_tenant');done.push('chaine_audit_tenant');
  return {executed:true,ok:true,passed:done,total:CHECKS.length,productionAuthorized:false,syntheticFixturesRetained:true};
 }catch(e){return {executed:true,ok:false,passed:done,total:CHECKS.length,error:done.length>=CHECKS.length?'preuve_incomplete':CHECKS[done.length],productionAuthorized:false,syntheticFixturesMayRemain:true};}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const execute=process.argv.includes('--execute-disposable');
 const result=await runProof(process.env,{execute});console.log(JSON.stringify(result,null,2));
 if(execute&&(!result.executed||!result.ok))process.exitCode=1;
}
