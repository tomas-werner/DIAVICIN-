// Adaptateur PostgreSQL Preview (données fictives exclusivement).
// Dans une transaction, même client pour le contexte RLS, les opérations et l'audit.
import {validUuid} from './auth.js';
export const dbConfigured=(env=process.env)=>Boolean(env.DATABASE_URL);
export class DbError extends Error{constructor(code,status=503){super(code);this.code=code;this.status=status;}}
export const tenantContextSql="select set_config('app.company_id',$1,true),set_config('app.user_id',$2,true)";
export function buildInsertRecord({companyId,module,form,data,amountHt,vatRate,amountTtc,createdBy,idempotencyKey}){
  return {text:`insert into public.records(company_id,module,form,status,data,amount_ht,vat_rate,amount_ttc,created_by,idempotency_key)
    values($1,$2,$3,'Brouillon',$4::jsonb,$5,$6,$7,$8,$9)
    on conflict(company_id,idempotency_key) do nothing returning id,status,created_at,row_version`,
    values:[companyId,module,form,JSON.stringify(data||{}),amountHt??null,vatRate??null,amountTtc??null,createdBy??null,idempotencyKey]};
}
export function buildListRecords({companyId,module,form,status,limit=50,offset=0}){
  const lim=Math.min(200,Math.max(1,Math.trunc(Number(limit)||50))),off=Math.min(100000,Math.max(0,Math.trunc(Number(offset)||0)));
  return {text:`select id,module,form,status,data,amount_ttc,created_at,updated_at,row_version,created_by from public.records
    where company_id=$1 and ($2::text is null or module=$2) and ($3::text is null or form=$3)
    and ($4::text is null or status=$4) order by created_at desc,id limit $5 offset $6`,
    values:[companyId,module||null,form||null,status||null,lim,off]};
}
async function connectPg(env){
  let url;try{url=new URL(env.DATABASE_URL);if(!['postgres:','postgresql:'].includes(url.protocol))throw new Error();}catch{throw new DbError('configuration_base_invalide');}
  // Empêcher les paramètres URL de remplacer la validation TLS.
  for(const key of [...url.searchParams.keys()])if(/^ssl/i.test(key))url.searchParams.delete(key);
  let pg;try{pg=await import('pg');}catch{throw new DbError('pilote_base_non_installe');}
  const client=new pg.Client({connectionString:url.toString(),ssl:{rejectUnauthorized:true},connectionTimeoutMillis:5000,query_timeout:12000});
  try{await client.connect();return client;}catch{await client.end().catch(()=>{});throw new DbError('base_indisponible');}
}
export async function withDb(env,fn,{user,connect=connectPg,product='business'}={}){
  if(!dbConfigured(env))return {ok:false,error:'base_non_configuree',status:503};
  if(env.DIAVICIN_DB_PREVIEW_ENABLED!=='1'||env.VERCEL_ENV!=='preview')return {ok:false,error:'base_preview_non_autorisee',status:503};
  if(!user||!['business','portal','saas'].includes(product)||user.product!==product||!validUuid(user.companyId)||!validUuid(user.userId))return {ok:false,error:'tenant_ou_identite_non_prouve',status:403};
  let client,started=false;
  try{
    client=await connect(env);await client.query('begin');started=true;
    await client.query("set local statement_timeout='10000ms'");
    await client.query("set local lock_timeout='5000ms'");
    await client.query('set local row_security=on');
    const role=await client.query("select current_user as name,r.rolsuper,r.rolbypassrls,r.rolcreaterole,r.rolcreatedb,r.rolreplication,exists(select 1 from pg_roles p where (p.rolsuper or p.rolbypassrls or p.rolcreaterole or p.rolcreatedb or p.rolreplication) and pg_has_role(r.oid,p.oid,'MEMBER')) as privileged_membership from pg_roles r where r.rolname=current_user");
    const r=role.rows[0];
    if(!r||r.name!=='diavicin_app'||r.rolsuper||r.rolbypassrls||r.rolcreaterole||r.rolcreatedb||r.rolreplication!==false||r.privileged_membership!==false)throw new DbError('role_base_non_autorise');
    const forced=await client.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[['companies','memberships','app_users','records','documents','audit_log','record_lot_claims','audit_events']]);
    if(forced.rows[0]?.n!==8)throw new DbError('rls_non_configuree');
    const grants=await client.query("select (has_any_column_privilege('public.audit_events','UPDATE') or has_table_privilege('public.audit_events','DELETE,TRUNCATE') or has_table_privilege('public.records','DELETE,TRUNCATE') or has_table_privilege('public.record_lot_claims','TRUNCATE') or has_any_column_privilege('public.records','INSERT WITH GRANT OPTION')) as unsafe");
    if(grants.rows[0]?.unsafe!==false)throw new DbError('droits_base_excessifs');
    await client.query(tenantContextSql,[user.companyId,user.userId]);
    const member=await client.query("select m.role from public.memberships m join public.app_users u on u.id=m.user_id where m.company_id=$1 and m.user_id=$2 and lower(u.email)=$3 and u.active and m.role=$4",[user.companyId,user.userId,user.email,user.role]);
    if(member.rows.length!==1)throw new DbError('adhesion_tenant_refusee',403);
    const result=await fn(client);
    await client.query('commit');started=false;
    return {ok:true,result};
  }catch(e){
    if(started)try{await client.query('rollback');}catch{}
    if(e instanceof DbError)return {ok:false,error:e.code,status:e.status};
    if(e?.code==='23505')return {ok:false,error:'conflit_unique',status:409};
    if(['40001','40P01','55P03'].includes(e?.code))return {ok:false,error:'conflit_transactionnel_reessayer',status:409};
    return {ok:false,error:'operation_base_refusee',status:503};
  }finally{if(client)try{await client.end();}catch{}}
}
