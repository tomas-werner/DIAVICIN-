import {validUuid,can} from './auth.js';
import {DbError} from './db.js';
export const hrForms={
 employee:['employee_read',{ref:'ref',state:['active','inactive']}],
 recruitment:['employee_read',{ref:'ref',stage:['candidate','interview','review']}],
 contract:['employee_read',{ref:'ref',category:['fixed','indefinite'],start:'date',end:'date'}],
 evaluation:['employee_read',{ref:'ref',period:'period',state:['prepared','reviewed']}],
 training:['employee_read',{ref:'ref',course:'ref',hours:'hours'}],
 leave:['leave_review',{ref:'ref',start:'date',end:'date',days:'days'}],
 payroll_component:['payroll_read',{ref:'ref',period:'period',category:['earning','employee_deduction','employer_cost'],cents:'cents'}],
 payslip:['payroll_read',{ref:'ref',period:'period',gross:'cents',net:'cents'}],
 social:['payroll_read',{ref:'ref',period:'period',scheme:['CNSS','AMO'],state:['prepared','review']}],
 paid_leave:['leave_review',{ref:'ref',period:'period',days:'days'}],
 advance:['payroll_read',{ref:'ref',period:'period',cents:'cents'}],
 declaration:['payroll_read',{ref:'ref',period:'period',state:['prepared','review']}]
};
const forms=hrForms;
const bad=(code,status=422)=>{throw new DbError(code,status)};
export function validHrFixture(kind,data){
 const form=Object.hasOwn(forms,kind)?forms[kind]:null;
 if(!form||!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).sort().join('|')!==Object.keys(form[1]).sort().join('|'))return false;
 for(const [k,t] of Object.entries(form[1])){
  const v=data[k];if(!(Array.isArray(t)?t.includes(v):t==='ref'?typeof v==='string'&&/^FICTIF-[A-Z0-9-]{1,30}$/.test(v):t==='period'?typeof v==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v):t==='date'?typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v:Number.isSafeInteger(v)&&v>=0&&v<=(t==='days'?366:t==='hours'?1000:100000000)))return false;
 }
 return !(data.start&&data.end&&data.start>data.end||kind==='payslip'&&data.net>data.gross);
}
export async function hrTestRead(c,u,kind){
 const f=Object.hasOwn(forms,kind)?forms[kind]:null;
 if(!f||u?.product!=='business'||!['admin','reviewer'].includes(u.role)||!validUuid(u.companyId)||!validUuid(u.userId)||!can(u.role,f[0]==='leave_review'?'approve':'read'))bad('dossier_rh_refuse',403);
 const proof=await c.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[['hr_test_dossiers','hr_access_grants']]);if(proof.rows[0]?.n!==2)bad('rls_rh_non_prouvee',503);
 const rights=await c.query("select (has_any_column_privilege('public.hr_test_dossiers','INSERT WITH GRANT OPTION,UPDATE,SELECT WITH GRANT OPTION') or has_table_privilege('public.hr_test_dossiers','DELETE,TRUNCATE,TRIGGER')) as unsafe");if(rights.rows[0]?.unsafe!==false)bad('droits_rh_excessifs',503);
 const q=await c.query("select version,data,status from (select distinct on(id) id,version,data,status from public.hr_test_dossiers where company_id=$1 and kind=$2 and synthetic order by id,version desc) latest order by id limit 50",[u.companyId,kind]);
 if(q.rows.some(r=>!validHrFixture(kind,r.data)||!Number.isSafeInteger(r.version)||r.version<1||!['Brouillon','En attente validation','Validé','Rejeté'].includes(r.status)))bad('dossier_rh_incoherent',503);
 return {rows:q.rows.map(r=>({version:r.version,status:r.status,data:r.data})),synthetic:true,readOnly:true};
}
