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
 where p.company_id=$1 group by p.id order by p.entry_date desc,p.id limit $2 offset $3`
});
export const financeViews=()=>Object.keys(views);
const tables=['finance_periods','finance_accounts','finance_journals','finance_postings','finance_lines'];
export async function financeRead(client,user,query={}){
 if(!financeReader(user))throw new DbError('lecture_finance_refusee',403);
 const {view}=query;const offset=query.offset===undefined?0:Number(query.offset);
 if(typeof view!=='string'||!Object.hasOwn(views,view)||!(query.offset===undefined||typeof query.offset==='string'&&/^\d{1,6}$/.test(query.offset))||!Number.isSafeInteger(offset)||offset<0||offset>100000)throw new DbError('vue_finance_invalide',422);
 const rls=await client.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[tables]);
 if(rls.rows[0]?.n!==tables.length)throw new DbError('rls_finance_non_prouvee');
 const rights=await client.query("select bool_or(has_any_column_privilege('public.'||t,'INSERT,UPDATE,REFERENCES,SELECT WITH GRANT OPTION') or has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER')) as unsafe from unnest($1::text[]) as t",[tables]);
 if(rights.rows[0]?.unsafe!==false)throw new DbError('droits_finance_excessifs');
 const result=await client.query(views[view],[user.companyId,50,offset]);
 if(view==='entries'&&result.rows.some(r=>r.actual_lines!==r.line_count||r.debit_cents==='0'||r.debit_cents!==r.credit_cents))throw new DbError('journal_incoherent');
 return {view,offset,rows:result.rows,readOnly:true,postingPerformed:false};
}
