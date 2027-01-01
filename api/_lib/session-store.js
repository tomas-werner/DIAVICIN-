import {withDb,DbError} from './db.js';
import {validUuid} from './auth.js';
const key=u=>[u.companyId,u.userId];
const sessionKey=(u,p)=>{if(!validUuid(p?.jti)||!Number.isSafeInteger(p.iat)||!Number.isSafeInteger(p.exp))throw new DbError('session_invalide',401);return [...key(u),p.jti];};
export async function admitAttempt(c,u){
 const r=await c.query(`insert into public.auth_login_controls(company_id,user_id,window_start,attempts) values($1,$2,clock_timestamp(),1)
 on conflict(company_id,user_id) do update set window_start=case when auth_login_controls.window_start<=clock_timestamp()-interval '15 minutes' then clock_timestamp() else auth_login_controls.window_start end,
 attempts=case when auth_login_controls.window_start<=clock_timestamp()-interval '15 minutes' then 1 else auth_login_controls.attempts+1 end
 where auth_login_controls.window_start<=clock_timestamp()-interval '15 minutes' or auth_login_controls.attempts<8 returning attempts`,key(u));
 return r.rows.length===1;
}
export async function registerSession(c,u,p,step=null){
 const k=sessionKey(u,p);
 if(step!==null){
  if(!Number.isSafeInteger(step)||step<0)throw new DbError('mfa_invalide',401);
  const r=await c.query('update public.auth_login_controls set last_totp_step=$3 where company_id=$1 and user_id=$2 and (last_totp_step is null or last_totp_step<$3) returning attempts',[...key(u),step]);
  if(r.rows.length!==1)throw new DbError('code_mfa_rejoue',401);
 }
 await c.query('insert into public.auth_sessions(company_id,user_id,jti,issued_at,expires_at,last_seen) values($1,$2,$3,to_timestamp($4/1000.0),to_timestamp($5/1000.0),to_timestamp($4/1000.0))',[...k,p.iat,p.exp]);
 return true;
}
export async function touchSession(c,u,p){
 const r=await c.query(`update public.auth_sessions set last_seen=greatest(last_seen,least(clock_timestamp(),expires_at)) where company_id=$1 and user_id=$2 and jti=$3 and revoked_at is null and expires_at>clock_timestamp() and last_seen>clock_timestamp()-interval '15 minutes' returning jti`,sessionKey(u,p));
 return r.rows.length===1;
}
export async function revokeSession(c,u,p){
 await c.query('update public.auth_sessions set revoked_at=greatest(issued_at,clock_timestamp()) where company_id=$1 and user_id=$2 and jti=$3 and revoked_at is null',sessionKey(u,p));return true;
}
// Gestion personnelle : le JTI est un identifiant de ligne, jamais le jeton signé.
export async function manageOwnSessions(c,u,p,operation,target=null){
 const self=sessionKey(u,p);
 if(!['list','revoke_other','revoke_others'].includes(operation)||
    (operation==='revoke_other'&&(!validUuid(target)||target.toLowerCase()===p.jti.toLowerCase()))||
    (operation!=='revoke_other'&&target!==null))throw new DbError('action_session_invalide',400);
 // Le contrôle et l'action partagent la transaction et le verrou de la session courante.
 if(!await touchSession(c,u,p))throw new DbError('session_revoquee_ou_inactive',401);
 const active="revoked_at is null and expires_at>clock_timestamp() and last_seen>clock_timestamp()-interval '15 minutes'";
 if(operation==='list'){
  const r=await c.query(`select jti,issued_at,expires_at,last_seen,(jti=$3) as current from public.auth_sessions
    where company_id=$1 and user_id=$2 and ${active} order by (jti=$3) desc,last_seen desc,jti limit 51`,self);
  return {sessions:r.rows.slice(0,50),truncated:r.rows.length>50};
 }
 const r=await c.query(`update public.auth_sessions set revoked_at=greatest(issued_at,clock_timestamp())
   where company_id=$1 and user_id=$2 and jti<>$3 and ${active}`+
   (operation==='revoke_other'?' and jti=$4':'')+' returning jti',operation==='revoke_other'?[...self,target]:self);
 return {revoked:r.rows.length};
}
export const durableRequired=env=>Boolean(env.VERCEL_ENV&&env.VERCEL_ENV!=='development');
export async function sessionTransaction(env,user,fn,db=withDb,{extraTables=[]}={}){
 if(env.VERCEL_ENV!=='preview'||!validUuid(user?.companyId)||!validUuid(user?.userId)||!['business','portal','saas'].includes(user.product))return {ok:false,error:'session_preview_non_autorisee',status:503};
 return db(env,async c=>{
  const required=['auth_sessions','auth_login_controls',...extraTables];
  if(!Array.isArray(extraTables)||extraTables.some(t=>typeof t!=='string'||!/^auth_[a-z_]+$/.test(t)))throw new DbError('table_session_non_autorisee');
  const proof=await c.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[required]);
  if(proof.rows[0]?.n!==required.length)throw new DbError('rls_sessions_non_prouvee');
  const rights=await c.query("select bool_or(has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER') or has_any_column_privilege('public.'||t,'INSERT WITH GRANT OPTION,UPDATE WITH GRANT OPTION,SELECT WITH GRANT OPTION')) as unsafe from unnest($1::text[]) t",[['auth_sessions','auth_login_controls']]);
  if(rights.rows[0]?.unsafe!==false)throw new DbError('droits_sessions_excessifs');
  return fn(c);
 },{user,product:user.product});
}
