import {DbError} from './db.js';
import {validUuid,can} from './auth.js';
// Liste blanche : accès comptable conservateur, lecture seule et Preview uniquement.
export const financeReader=u=>Boolean(u?.product==='business'&&['admin','reviewer'].includes(u.role)&&can(u.role,'read')&&validUuid(u.companyId)&&validUuid(u.userId));
const views=Object.freeze({
 accounts:'select code,label,active,postable from public.finance_accounts where company_id=$1 order by code limit $2 offset $3',
 journals:'select code,label,active from public.finance_journals where company_id=$1 order by code limit $2 offset $3',
 periods:'select code,starts_on::text,ends_on::text,status from public.finance_periods where company_id=$1 order by starts_on,code limit $2 offset $3',
 entries:`select p.id,p.entry_date::text,p.period_code,p.journal_code,p.currency,p.line_count,p.reversal_of,
 count(l.line_no)::int as actual_lines,coalesce(sum(l.debit_cents),0)::text as debit_cents,coalesce(sum(l.credit_cents),0)::text as credit_cents
 from public.finance_postings p left join public.finance_lines l on l.company_id=p.company_id and l.posting_id=p.id
 where p.company_id=$1 group by p.id order by p.entry_date desc,p.id limit $2 offset $3`,
 lettering:`select p.id as posting_id,l.line_no,p.entry_date::text,p.journal_code,l.account_code,p.currency,
 l.debit_cents::text,l.credit_cents::text,(p.reversal_of is not null) as reversal
 from public.finance_postings p join public.finance_lines l on l.company_id=p.company_id and l.posting_id=p.id
 where p.company_id=$1 and p.period_code=$4 order by p.entry_date,p.id,l.line_no limit $2 offset $3`,
 balance:`with amounts as (
 select l.account_code as code,a.label,sum(l.debit_cents) as debit,sum(l.credit_cents) as credit
 from public.finance_postings p join public.finance_lines l on l.company_id=p.company_id and l.posting_id=p.id
 join public.finance_accounts a on a.company_id=l.company_id and a.code=l.account_code
 where p.company_id=$1 and p.period_code=$4 group by l.account_code,a.label
 ), totals as (select count(*)::int as account_count,sum(debit)::text as total_debit,sum(credit)::text as total_credit from amounts),
 page as (select code,label,debit::text as debit_cents,credit::text as credit_cents,(debit-credit)::text as balance_cents from amounts order by code limit $2 offset $3)
 select page.*,totals.* from totals left join page on true order by page.code`
});
export const financeViews=()=>Object.keys(views);
const tables=['finance_periods','finance_accounts','finance_journals','finance_postings','finance_lines'];
export async function financeRead(client,user,query={}){
 if(!financeReader(user))throw new DbError('lecture_finance_refusee',403);
 const {view,period}=query;const offset=query.offset===undefined?0:Number(query.offset);
 if(typeof view!=='string'||!Object.hasOwn(views,view)||!(query.offset===undefined||typeof query.offset==='string'&&/^\d{1,6}$/.test(query.offset))||!Number.isSafeInteger(offset)||offset<0||offset>100000)throw new DbError('vue_finance_invalide',422);
 const periodView=['balance','lettering'].includes(view);
 if(periodView&&(typeof period!=='string'||period.length<1||period.length>120||period.trim()!==period)||!periodView&&period!==undefined)throw new DbError('periode_finance_invalide',422);
 const rls=await client.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[tables]);
 if(rls.rows[0]?.n!==tables.length)throw new DbError('rls_finance_non_prouvee');
 const rights=await client.query("select bool_or(has_any_column_privilege('public.'||t,'INSERT,UPDATE,REFERENCES,SELECT WITH GRANT OPTION') or has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER')) as unsafe from unnest($1::text[]) as t",[tables]);
 if(rights.rows[0]?.unsafe!==false)throw new DbError('droits_finance_excessifs');
 if(periodView){
  const p=await client.query('select code,status from public.finance_periods where company_id=$1 and code=$2',[user.companyId,period]);
  if(p.rows.length!==1)throw new DbError('periode_finance_introuvable',404);
  if(view==='lettering'){
   const x=await client.query(views.lettering,[user.companyId,50,offset,period]);
   const cents=v=>typeof v==='string'&&/^(0|[1-9][0-9]*)$/.test(v);
   if(x.rows.length>50||x.rows.some(r=>!validUuid(r.posting_id)||!Number.isSafeInteger(r.line_no)||r.line_no<1||r.currency!=='MAD'||typeof r.reversal!=='boolean'||!cents(r.debit_cents)||!cents(r.credit_cents)||(r.debit_cents==='0')===(r.credit_cents==='0')))throw new DbError('lignes_lettrage_incoherentes');
   return {view,offset,period,periodStatus:p.rows[0].status,rows:x.rows.map(({posting_id,line_no,entry_date,journal_code,account_code,currency,debit_cents,credit_cents,reversal})=>({posting_id,line_no,entry_date,journal_code,account_code,currency,debit_cents,credit_cents,reversal,lettering_status:'ND — auxiliaire et allocations non prouvés'})),readOnly:true,postingPerformed:false,letteringPerformed:false};
  }
  const x=await client.query(views.balance,[user.companyId,50,offset,period]),head=x.rows[0];
  if(!head||!Number.isSafeInteger(head.account_count)||head.account_count<0||head.total_debit!==head.total_credit||head.account_count>0&&(!/^\d+$/.test(head.total_debit)||head.total_debit==='0'))throw new DbError('balance_incoherente');
  return {view,offset,period,periodStatus:p.rows[0].status,rows:x.rows.filter(r=>r.code!==null).map(({account_count,total_debit,total_credit,...r})=>r),totals:{accountCount:head.account_count,debitCents:head.total_debit,creditCents:head.total_credit},readOnly:true,postingPerformed:false,statementsCertified:false};
 }
 const result=await client.query(views[view],[user.companyId,50,offset]);
 if(view==='entries'&&result.rows.some(r=>r.actual_lines!==r.line_count||r.debit_cents==='0'||r.debit_cents!==r.credit_cents))throw new DbError('journal_incoherent');
 return {view,offset,rows:result.rows,readOnly:true,postingPerformed:false};
}
