import {DbError} from './db.js';
import {validUuid,can,ROLES} from './auth.js';
import {RECORD_FORMS} from './record-catalog.js';
import {allowedForm} from './record-contract.js';
import {KPI_CONTRACT_ROWS,KPI_DICTIONARY_VERSION,KPI_DICTIONARY_SHA256} from './kpi-contract-data.js';
const masterViews=Object.freeze({
 units:`select unit,count(*)::int as item_count from (select distinct on(id) id,unit,active,status from public.trade_items where company_id=$1 order by id,version desc) latest where active and status='Validé' group by unit order by unit limit $2 offset $3`,
 currencies:`select currency,count(*)::int as tariff_count from (select distinct on(id) id,currency,active,status,valid_from,valid_to from public.trade_tariffs where company_id=$1 order by id,version desc) latest where active and status='Validé' and current_date between valid_from and valid_to group by currency order by currency limit $2 offset $3`,
 parties:`select id,version,code,label,kind,active,status from (select distinct on(id) id,version,code,label,kind,active,status from public.trade_parties where company_id=$1 order by id,version desc) latest order by code,id limit $2 offset $3`,
 items:`select id,version,code,label,unit,active,status from (select distinct on(id) id,version,code,label,unit,active,status from public.trade_items where company_id=$1 order by id,version desc) latest order by code,id limit $2 offset $3`,
 tariffs:`select t.id,t.version,p.code as party_code,p.version as party_version,i.code as item_code,i.version as item_version,t.direction,t.currency,t.unit_net_cents::text,t.valid_from::text,t.valid_to::text,t.active,t.status
 from (select distinct on(id) id,company_id,version,party_id,party_version,item_id,item_version,direction,currency,unit_net_cents,valid_from,valid_to,active,status from public.trade_tariffs where company_id=$1 order by id,version desc) t
 join public.trade_parties p on p.company_id=t.company_id and p.id=t.party_id and p.version=t.party_version
 join public.trade_items i on i.company_id=t.company_id and i.id=t.item_id and i.version=t.item_version order by p.code,i.code,t.id limit $2 offset $3`
});
const propertyViews=Object.freeze({
 availability:`select t.title_ref,p.code as program_code,u.availability,count(*)::int as unit_count,
 count(*) filter(where exists(select 1 from public.record_lot_claims c where c.company_id=u.company_id and c.lot_id=u.record_id))::int as claims_present,
 count(*) filter(where r.module<>'stock' or r.form<>'Lots / unités' or r.status<>'Validé')::int as sources_to_review
 from public.imm_unit u join public.imm_level l on l.company_id=u.company_id and l.id=u.level_id
 join public.imm_building b on b.company_id=l.company_id and b.id=l.building_id
 join public.imm_program p on p.company_id=b.company_id and p.id=b.program_id
 join public.imm_land t on t.company_id=p.company_id and t.id=p.land_id
 join public.records r on r.company_id=u.company_id and r.id=u.record_id
 where u.company_id=$1 group by t.title_ref,p.id,p.code,u.availability order by t.title_ref,p.code,p.id,u.availability limit $2 offset $3`,
 land:`select t.title_ref,t.version,r.module as source_module,r.form as source_form,r.status as source_status
 from public.imm_land t join public.records r on r.company_id=t.company_id and r.id=t.record_id
 where t.company_id=$1 order by t.title_ref,t.id limit $2 offset $3`,
 programs:`select l.title_ref,p.code,p.version,r.module as source_module,r.form as source_form,r.status as source_status
 from public.imm_program p join public.imm_land l on l.company_id=p.company_id and l.id=p.land_id join public.records r on r.company_id=p.company_id and r.id=p.record_id
 where p.company_id=$1 order by l.title_ref,p.code,p.id limit $2 offset $3`,
 buildings:`select p.code as program_code,b.code,b.version,r.status as source_status
 from public.imm_building b join public.imm_program p on p.company_id=b.company_id and p.id=b.program_id join public.records r on r.company_id=b.company_id and r.id=b.record_id
 where b.company_id=$1 order by p.code,b.code,b.id limit $2 offset $3`,
 units:`select p.code as program_code,b.code as building_code,l.code as level_code,u.code,u.version,u.surface_cm2::text,u.price_cents::text,u.currency,u.availability,r.status as source_status,
 (r.module='stock' and r.form='Lots / unités') as source_type_ok,exists(select 1 from public.record_lot_claims c where c.company_id=u.company_id and c.lot_id=u.record_id) as claim_present
 from public.imm_unit u join public.imm_level l on l.company_id=u.company_id and l.id=u.level_id join public.imm_building b on b.company_id=l.company_id and b.id=l.building_id
 join public.imm_program p on p.company_id=b.company_id and p.id=b.program_id join public.records r on r.company_id=u.company_id and r.id=u.record_id
 where u.company_id=$1 order by p.code,b.code,l.code,u.code,u.id limit $2 offset $3`
});
const biViews=Object.freeze({
 mappings:`with codes as (select code,ordinality from unnest($4::text[]) with ordinality as x(code,ordinality)),
 latest as (select distinct on(kpi_code,scope_id) kpi_code,scope_id,version,dictionary_version,dictionary_hash,status,valid_from,valid_to from public.bi_kpi_bindings where company_id=$1 order by kpi_code,scope_id,version desc),
 counts as (select kpi_code,count(*)::int as scope_count,count(*) filter(where status='Validé' and dictionary_version=$5 and dictionary_hash=$6 and current_date between valid_from and valid_to)::int as approved_current,
 count(*) filter(where dictionary_version<>$5 or dictionary_hash<>$6)::int as stale_dictionary from latest group by kpi_code)
 select codes.code,coalesce(counts.scope_count,0) as scope_count,coalesce(counts.approved_current,0) as approved_current,coalesce(counts.stale_dictionary,0) as stale_dictionary
 from codes left join counts on counts.kpi_code=codes.code order by codes.ordinality limit $2 offset $3`
});
const hrActions=Object.freeze({employee_read:'read',leave_review:'approve',payroll_prepare:'create',payroll_approve:'approve',payroll_read:'read',payroll_export:'export',payroll_aggregate:'read'});
const hrScopeQuery=`with latest as (select distinct on(action,employee_id) action,employee_id,version,status,active,valid_from,valid_to from public.hr_access_grants
 where company_id=$1 and subject_id=$4 order by action,employee_id,version desc),
 counts as (select action,count(*) filter(where status='Validé' and active and current_date between valid_from and valid_to)::int as active_count from latest group by action)
 select a.action,coalesce(c.active_count,0) as active_count from unnest($5::text[]) as a(action) left join counts c on c.action=a.action order by a.action limit $2 offset $3`;
const hrViews=Object.freeze({scope:hrScopeQuery,leave_scope:hrScopeQuery,payroll_prepare_scope:hrScopeQuery,employee_scope:hrScopeQuery,payroll_read_scope:hrScopeQuery});
const hrViewActions={scope:Object.keys(hrActions),leave_scope:['leave_review'],payroll_prepare_scope:['payroll_prepare','payroll_approve'],employee_scope:['employee_read'],payroll_read_scope:['payroll_read','payroll_export']};
const hrAllowed=(role,view)=>hrViewActions[view].filter(a=>can(role,hrActions[a]));
const adminViews=Object.freeze({
 members:`with totals as (select role,count(*)::int as member_count from public.memberships where company_id=$1 group by role)
 select roles.role,coalesce(totals.member_count,0) as member_count from unnest($4::text[]) as roles(role) left join totals on totals.role=roles.role order by roles.role limit $2 offset $3`,
 company:`select name as company_name,created_at::text from public.companies where id=$1 order by id limit $2 offset $3`
});
const auditActions=Object.freeze(['record.create','record.update','record.submit','record.approve','record.reject','record.return','record.close','record.cancel']);
const auditViews=Object.freeze({
 actions:`select action,count(*)::int as event_count from public.audit_events where company_id=$1 group by action order by action limit $2 offset $3`
});
const gedViews=Object.freeze({
 scan_queue:`select case when record_id is null then 'non_rattache' else 'rattache' end as attachment_state,count(*)::int as document_count from public.documents where company_id=$1 and ocr_status='a_verifier' group by attachment_state order by attachment_state limit $2 offset $3`,
 documents:`select case when record_id is null then 'non_rattache' else 'rattache' end as attachment_state,count(*)::int as document_count from public.documents where company_id=$1 group by attachment_state order by attachment_state limit $2 offset $3`,
 ocr_review:`select ocr_status,count(*)::int as document_count from public.documents where company_id=$1 group by ocr_status order by ocr_status limit $2 offset $3`
});
const gedVersionViews=Object.freeze({versions:`select version,count(*)::int as document_count from public.ged_document_versions where company_id=$1 group by version order by version limit $2 offset $3`});
const workflowViews=Object.freeze({
 exceptions:`select r.module,r.form,r.status,count(*)::int as pending_count from public.records r where r.company_id=$1 and r.status in ('Rejeté','Annulé') and exists(select 1 from jsonb_to_recordset($4::jsonb) as allowed(module text,form text) where allowed.module=r.module and allowed.form=r.form) group by r.module,r.form,r.status order by r.module,r.form,r.status limit $2 offset $3`,
 approvals:`select r.module,r.form,count(*)::int as pending_count from public.records r
 where r.company_id=$1 and r.status='En attente validation' and exists(select 1 from jsonb_to_recordset($4::jsonb) as allowed(module text,form text) where allowed.module=r.module and allowed.form=r.form)
 group by r.module,r.form order by r.module,r.form limit $2 offset $3`
});
const circuitViews=Object.freeze({circuits:`select module,form,transition,reviewer_role,status,count(*)::int as draft_count from (select distinct on(id) id,module,form,transition,reviewer_role,status from public.workflow_circuit_drafts where company_id=$1 order by id,version desc) latest where exists(select 1 from jsonb_to_recordset($4::jsonb) a(module text,form text) where a.module=latest.module and a.form=latest.form) group by module,form,transition,reviewer_role,status order by module,form,transition,reviewer_role,status limit $2 offset $3`});
const delegationViews=Object.freeze({delegations:`select module,form,action,status,count(*)::int as draft_count from (select distinct on(id) id,module,form,action,status,valid_from,valid_to from public.workflow_delegation_drafts where company_id=$1 order by id,version desc) latest where current_date between valid_from and valid_to and exists(select 1 from jsonb_to_recordset($4::jsonb) a(module text,form text) where a.module=latest.module and a.form=latest.form) group by module,form,action,status order by module,form,action,status limit $2 offset $3`});
const domains=Object.freeze({workflow_circuits:{tables:['workflow_circuit_drafts'],views:circuitViews,flag:'DIAVICIN_WORKFLOW_DRAFT_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},workflow_delegations:{tables:['workflow_delegation_drafts'],views:delegationViews,flag:'DIAVICIN_WORKFLOW_DRAFT_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},ged_versions:{tables:['ged_document_versions'],views:gedVersionViews,flag:'DIAVICIN_GED_VERSIONS_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},ged:{tables:['documents'],views:gedViews,flag:'DIAVICIN_GED_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},master:{tables:['trade_parties','trade_items','trade_tariffs'],views:masterViews,flag:'DIAVICIN_MASTER_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},property:{tables:['imm_land','imm_program','imm_building','imm_level','imm_unit'],views:propertyViews,flag:'DIAVICIN_PROPERTY_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},bi:{tables:['bi_kpi_bindings'],views:biViews,flag:'DIAVICIN_BI_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},hr:{tables:['hr_access_grants'],views:hrViews,flag:'DIAVICIN_HR_SCOPE_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},admin:{tables:['companies','memberships'],views:adminViews,flag:'DIAVICIN_ADMIN_READ_PREVIEW_ENABLED',roles:['admin']},audit:{tables:['audit_events'],views:auditViews,flag:'DIAVICIN_ADMIN_AUDIT_READ_PREVIEW_ENABLED',roles:['admin'],appendOnlyBase:true},workflow:{tables:['records'],views:workflowViews,flag:'DIAVICIN_WORKFLOW_READ_PREVIEW_ENABLED',roles:['admin','reviewer'],existingMutableBase:true}});
export function domainConfig(domain){return typeof domain==='string'&&Object.hasOwn(domains,domain)?domains[domain]:null;}
export function specializedReader(user,domain){const d=domainConfig(domain);return Boolean(d&&user?.product==='business'&&d.roles.includes(user.role)&&can(user.role,'read')&&validUuid(user.companyId)&&validUuid(user.userId));}
export async function specializedRead(client,user,query={}){
 const {domain,view}=query,d=domainConfig(domain);if(!specializedReader(user,domain))throw new DbError('lecture_specialisee_refusee',403);
 const offset=query.offset===undefined?0:Number(query.offset);
 if(typeof view!=='string'||!Object.hasOwn(d.views,view)||!(query.offset===undefined||typeof query.offset==='string'&&/^\d{1,6}$/.test(query.offset))||!Number.isSafeInteger(offset)||offset<0||offset>100000)throw new DbError('vue_specialisee_invalide',422);
 const rls=await client.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[d.tables]);
 if(rls.rows[0]?.n!==d.tables.length)throw new DbError('rls_specialisee_non_prouvee');
 const rights=await client.query(d.appendOnlyBase?
  "select bool_or(has_any_column_privilege('public.'||t,'INSERT WITH GRANT OPTION,UPDATE,REFERENCES,SELECT WITH GRANT OPTION') or has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER')) as unsafe from unnest($1::text[]) as t":
  d.existingMutableBase?
  "select bool_or(has_any_column_privilege('public.'||t,'INSERT WITH GRANT OPTION,UPDATE WITH GRANT OPTION,REFERENCES,SELECT WITH GRANT OPTION') or has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER')) as unsafe from unnest($1::text[]) as t":
  "select bool_or(has_any_column_privilege('public.'||t,'INSERT,UPDATE,REFERENCES,SELECT WITH GRANT OPTION') or has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER')) as unsafe from unnest($1::text[]) as t",[d.tables]);
 if(rights.rows[0]?.unsafe!==false)throw new DbError('droits_specialises_excessifs');
 const params=[user.companyId,50,offset];
 if(domain==='bi')params.push(KPI_CONTRACT_ROWS.map(r=>r[0]),KPI_DICTIONARY_VERSION,KPI_DICTIONARY_SHA256);
 if(domain==='hr')params.push(user.userId,hrAllowed(user.role,view));
 if(domain==='admin'&&view==='members')params.push(Object.keys(ROLES));
 if(['workflow','workflow_circuits','workflow_delegations'].includes(domain))params.push(JSON.stringify(Object.entries(RECORD_FORMS).flatMap(([module,forms])=>forms.filter(form=>allowedForm(module,form)).map(form=>({module,form})))));
 const result=await client.query(d.views[view],params);
 if(domain==='ged_versions'){
  if(result.rows.length>50||new Set(result.rows.map(r=>r.version)).size!==result.rows.length||result.rows.some(r=>!Number.isSafeInteger(r.version)||r.version<1||!Number.isSafeInteger(r.document_count)||r.document_count<1))throw new DbError('versions_ged_incoherentes');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({version:r.version,document_count:r.document_count,review_status:'Empreinte enregistrée — contenu et validation ND'}))};
 }
 if(domain==='ged'){
  const key=view!=='ocr_review'?'attachment_state':'ocr_status',states=view!=='ocr_review'?['rattache','non_rattache']:['a_verifier','approuve','rejete'];
  if(result.rows.length>states.length||new Set(result.rows.map(r=>r[key])).size!==result.rows.length||result.rows.some(r=>!states.includes(r[key])||!Number.isSafeInteger(r.document_count)||r.document_count<1))throw new DbError('ged_agregat_incoherent');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({[key]:r[key],document_count:r.document_count,review_status:'Métadonnées uniquement — preuve documentaire ND'}))};
 }
 if(domain==='property'&&view==='availability'){
  if(result.rows.length>50||result.rows.some(r=>typeof r.title_ref!=='string'||!r.title_ref.trim()||typeof r.program_code!=='string'||!r.program_code.trim()||!['draft','available','reserved','vefa','sold','unavailable'].includes(r.availability)||!Number.isSafeInteger(r.unit_count)||r.unit_count<1||![r.claims_present,r.sources_to_review].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=r.unit_count)))throw new DbError('disponibilites_incoherentes');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(({title_ref,program_code,availability,unit_count,claims_present,sources_to_review})=>({title_ref,program_code,availability,unit_count,claims_present,sources_to_review,decision_status:'ND — disponibilité opérationnelle non prouvée'}))};
 }
 if(domain==='master'&&['units','currencies'].includes(view)){
  const units=view==='units',key=units?'unit':'currency',count=units?'item_count':'tariff_count';
  if(result.rows.length>50||result.rows.some(r=>typeof r[key]!=='string'||!r[key].trim()||r[key].length>120||!units&&r[key]!=='MAD'||!Number.isSafeInteger(r[count])||r[count]<1))throw new DbError('referentiel_agrege_incoherent');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({[key]:r[key],[count]:r[count],scope_status:units?'Unités observées — nomenclature non certifiée':'Devises observées — taxes et change ND'}))};
 }
 if(domain==='admin'&&view==='members'){
  if(result.rows.some(r=>!Object.hasOwn(ROLES,r.role)||!Number.isSafeInteger(r.member_count)||r.member_count<0))throw new DbError('roles_incoherents');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({role:r.role,label:ROLES[r.role].label,member_count:r.member_count,permissions:ROLES[r.role].perms.join(', ')}))};
 }
 if(domain==='audit'){
  if(result.rows.some(r=>!auditActions.includes(r.action)||!Number.isSafeInteger(r.event_count)||r.event_count<1))throw new DbError('audit_incoherent');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({action:r.action,event_count:r.event_count}))};
 }
 if(['workflow_circuits','workflow_delegations'].includes(domain)){
  const circuit=domain==='workflow_circuits';
  if(result.rows.length>50||result.rows.some(r=>!allowedForm(r.module,r.form)||!Number.isSafeInteger(r.draft_count)||r.draft_count<1||!(circuit?['Brouillon','Validé','Rejeté']:['Brouillon','Validé','Rejeté','Révoqué']).includes(r.status)||(circuit?!['submit','approve','reject','return','close','cancel'].includes(r.transition)||!['admin','reviewer','editor'].includes(r.reviewer_role):!['approve','reject'].includes(r.action))))throw new DbError('workflow_brouillons_incoherents');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({module:r.module,form:r.form,...(circuit?{transition:r.transition,reviewer_role:r.reviewer_role}:{action:r.action}),status:r.status,draft_count:r.draft_count,decision_status:'Registre de préparation — aucun droit effectif'}))};
 }
 if(domain==='workflow'){
  if(result.rows.some(r=>!allowedForm(r.module,r.form)||view==='exceptions'&&!['Rejeté','Annulé'].includes(r.status)||!Number.isSafeInteger(r.pending_count)||r.pending_count<1))throw new DbError('file_workflow_incoherente');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({module:r.module,form:r.form,...(view==='exceptions'?{status:r.status}:{}),pending_count:r.pending_count}))};
 }
 if(domain==='hr'){
  if(result.rows.length>50||new Set(result.rows.map(r=>r.action)).size!==result.rows.length||result.rows.some(r=>!hrAllowed(user.role,view).includes(r.action)||!Number.isSafeInteger(r.active_count)||r.active_count<0))throw new DbError('habilitation_incoherente');
  return {domain,view,offset,readOnly:true,rows:result.rows.map(r=>({action:r.action,active_count:r.active_count,status:'Vérification dédiée nécessaire'}))};
 }
 if(domain==='bi'){
  const definitions=new Map(KPI_CONTRACT_ROWS.map(r=>[r[0],r]));
  if(result.rows.some(r=>!definitions.has(r.code)||![r.scope_count,r.approved_current,r.stale_dictionary].every(n=>Number.isSafeInteger(n)&&n>=0)||r.approved_current+r.stale_dictionary>r.scope_count))throw new DbError('mapping_incoherent');
  return {domain,view,offset,rows:result.rows.map(r=>({...r,unit:definitions.get(r.code)[3],value:null,measure_status:'ND — mesure non chargée'})),readOnly:true,dictionaryCount:KPI_CONTRACT_ROWS.length};
 }
 return {domain,view,offset,rows:result.rows,readOnly:true};
}
