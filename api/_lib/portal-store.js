import {randomUUID} from 'node:crypto';
import {validUuid,can} from './auth.js';
import {DbError} from './db.js';
const kinds=['buyer','tenant','coowner','supplier'];
const categories=['information','document','rectification','assistance'];
const purposes=['suivi_demande','notifications_internes'];
const deny=(code,status=422)=>{throw new DbError(code,status)};
export async function portalStore(c,u,view,action,input={}){
 if(u?.product!=='portal'||!validUuid(u.companyId)||!validUuid(u.userId)||!can(u.role,action==='list'?'read':'create'))deny('portail_refuse',403);
 if(![...kinds,'requests','consents'].includes(view)||!['list','create','withdraw'].includes(action)||action==='withdraw'&&!kinds.includes(view)||action==='create'&&kinds.includes(view))deny('action_portail_invalide');
 const proof=await c.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[['portal_dossiers','portal_requests','portal_consents','portal_bindings','portal_withdrawals']]);if(proof.rows[0]?.n!==5)deny('rls_portail_non_prouvee',503);
 const rights=await c.query("select bool_or(has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER,UPDATE') or has_any_column_privilege('public.'||t,'UPDATE,INSERT WITH GRANT OPTION,SELECT WITH GRANT OPTION')) as unsafe from unnest($1::text[]) t",[['portal_dossiers','portal_requests','portal_consents','portal_bindings','portal_withdrawals']]);if(rights.rows[0]?.unsafe!==false)deny('droits_portail_excessifs',503);
 const args=[u.companyId,u.userId];
 if(action==='list'){
  if(kinds.includes(view)){const r=await c.query('select id,external_ref,status from public.portal_dossiers where company_id=$1 and subject_id=$2 and active and kind=$3 order by id limit 50',[...args,view]);return {rows:r.rows};}
  const table=view==='requests'?'portal_requests':'portal_consents',fields=view==='requests'?'r.category':'r.purpose,r.choice';
  const r=await c.query(`select r.id,r.dossier_id,${fields},r.created_at::text from public.${table} r join public.portal_dossiers d on d.company_id=r.company_id and d.id=r.dossier_id and d.subject_id=r.subject_id where r.company_id=$1 and r.subject_id=$2 and d.active order by r.created_at desc,r.id limit 50`,args);return {rows:r.rows};
 }
 if(!validUuid(input.dossierId))deny('dossier_invalide');
 await c.query('select pg_advisory_xact_lock(hashtextextended($1,0))',[u.companyId+'|portal|'+input.dossierId.toLowerCase()]);
 const d=await c.query('select id,kind from public.portal_dossiers where company_id=$1 and subject_id=$2 and id=$3 and active',[...args,input.dossierId]);if(d.rows.length!==1)deny('dossier_refuse',403);
 if(action==='withdraw'){
  if(d.rows[0].kind!==view||Object.keys(input).some(k=>!['action','dossierId'].includes(k)))deny('retrait_invalide');
  await c.query('insert into public.portal_withdrawals(company_id,subject_id,dossier_id) values($1,$2,$3)',[...args,input.dossierId]);
  return {withdrawn:true,sent:false};
 }
 if(view==='requests'){
  if(!categories.includes(input.category)||Object.keys(input).some(k=>!['action','dossierId','category'].includes(k)))deny('demande_invalide');
  const r=await c.query('insert into public.portal_requests(company_id,subject_id,id,dossier_id,category) values($1,$2,$3,$4,$5) returning id,dossier_id,category,created_at::text',[...args,randomUUID(),input.dossierId,input.category]);return {record:r.rows[0],sent:false};
 }
 if(!purposes.includes(input.purpose)||typeof input.choice!=='boolean'||Object.keys(input).some(k=>!['action','dossierId','purpose','choice'].includes(k)))deny('consentement_invalide');
 const r=await c.query('insert into public.portal_consents(company_id,subject_id,id,dossier_id,purpose,choice) values($1,$2,$3,$4,$5,$6) returning id,dossier_id,purpose,choice,created_at::text',[...args,randomUUID(),input.dossierId,input.purpose,input.choice]);return {record:r.rows[0],sent:false};
}
