import {randomUUID} from 'node:crypto';
import {validUuid,can} from './auth.js';
import {DbError} from './db.js';
const bad=(code,status=422)=>{throw new DbError(code,status)};
export async function ops03Store(c,u,kind,action,input={}){
 if(!['backup','classification','signature_intent'].includes(kind)||!['list','create'].includes(action))bad('operation_invalide');
 if(u?.product!=='business'||!validUuid(u.companyId)||!validUuid(u.userId)||!['admin','reviewer'].includes(u.role)||!can(u.role,action==='list'?'read':'create')||kind==='backup'&&(u.role!=='admin'||action!=='list'))bad('operation_refusee',403);
 const tables=kind==='backup'?['backup_test_manifests']:['ged_review_scopes','ged_review_intents'];
 const proof=await c.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[tables]);if(proof.rows[0]?.n!==tables.length)bad('rls_ops_non_prouvee',503);
 const rights=await c.query("select bool_or(has_table_privilege('public.'||t,'UPDATE,DELETE,TRUNCATE,TRIGGER') or has_any_column_privilege('public.'||t,'UPDATE,INSERT WITH GRANT OPTION,SELECT WITH GRANT OPTION')) as unsafe from unnest($1::text[]) t",[tables]);if(rights.rows[0]?.unsafe!==false)bad('droits_ops_excessifs',503);
 if(kind==='backup'){const r=await c.query('select method,restore_verified,record_count,duration_ms::text,created_at::text from public.backup_test_manifests where company_id=$1 order by created_at desc,id limit 50',[u.companyId]);return {rows:r.rows,operationPerformed:false};}
 if(action==='list'){
  const s=await c.query('select document_id,document_version from public.ged_review_scopes where company_id=$1 and subject_id=$2 and active order by document_id,document_version limit 50',[u.companyId,u.userId]);
  const r=await c.query('select document_id,document_version,kind,category,created_at::text from public.ged_review_intents where company_id=$1 and subject_id=$2 and kind=$3 order by created_at desc,id limit 50',[u.companyId,u.userId,kind]);
  return {scopes:s.rows,rows:r.rows,operationPerformed:false};
 }
 if(!validUuid(input.documentId)||!Number.isSafeInteger(input.version)||input.version<1||Object.keys(input).some(k=>!['action','documentId','version','category'].includes(k))||kind==='classification'&&!['contrat','facture','courrier','technique','autre'].includes(input.category)||kind==='signature_intent'&&input.category!==undefined)bad('intention_ged_invalide');
 const scope=await c.query('select document_id from public.ged_review_scopes where company_id=$1 and subject_id=$2 and document_id=$3 and document_version=$4 and active',[u.companyId,u.userId,input.documentId,input.version]);if(scope.rows.length!==1)bad('document_hors_perimetre',403);
 const r=await c.query('insert into public.ged_review_intents(company_id,id,document_id,document_version,subject_id,kind,category) values($1,$2,$3,$4,$5,$6,$7) returning id,kind,category,document_version',[u.companyId,randomUUID(),input.documentId,input.version,u.userId,kind,input.category??null]);
 return {record:r.rows[0],operationPerformed:false,signaturePerformed:false,humanReviewRequired:true};
}
