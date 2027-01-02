import {check} from './decisions.js';
const period=['Période fictive','ref'],journal=['Journal fictif','ref'],date=['Date','date'];
// PostgreSQL numeric(18,2) est transmis en chaîne. Aucun arrondi flottant des centimes.
export function exactCents(value){
 const m=typeof value==='string'&&/^(\d{1,16})\.(\d{2})$/.exec(value);
 return m?BigInt(m[1])*100n+BigInt(m[2]):null;
}
const options={
 finance_post:{source:['Pièce validée (UUID)','uuid'],sourceVersion:['Version de la pièce','number'],period,journal,date,debit:['Compte débit fictif','ref'],credit:['Compte crédit fictif','ref'],cents:['Montant TTC en centimes','number']},
 finance_reverse:{posting:['Écriture à contrepasser (UUID)','uuid'],period,journal,date},
 finance_close:{period}
};
export const finance=Object.entries(options).map(([kind,fields])=>({
 domain:'finance',kind,fields,key:d=>d.source||d.posting||d.period,
 async verify(c,u,d){
  check(u.mfa===true,'mfa_requise',403);
  const per=(await c.query('select code,status,starts_on::text,ends_on::text from public.finance_periods where company_id=$1 and code=$2',[u.companyId,d.period])).rows[0];
  check(per?.status==='Ouverte'&&(!d.date||d.date>=per.starts_on&&d.date<=per.ends_on),'periode_non_ouverte');
  if(d.source){
   const r=(await c.query('select data,amount_ttc::text,row_version,status,created_by from public.records where company_id=$1 and id=$2',[u.companyId,d.source])).rows[0];
   check(r?.status==='Validé'&&r.row_version===d.sourceVersion&&/^FICTIF-[A-Z0-9-]{1,30}$/.test(r.data?.['Référence']||'')&&exactCents(r.amount_ttc)===BigInt(d.cents)&&d.cents>0&&d.debit!==d.credit,'source_finance_refusee');
   check((await c.query('select code from public.finance_accounts where company_id=$1 and code=any($2::text[]) and active and postable',[u.companyId,[d.debit,d.credit]])).rows.length===2,'compte_non_autorise');
  }
  if(d.posting)check((await c.query('select id from public.finance_postings where company_id=$1 and id=$2 and reversal_of is null',[u.companyId,d.posting])).rows.length===1,'contrepassation_refusee');
  if(d.journal)check((await c.query('select code from public.finance_journals where company_id=$1 and code=$2 and active',[u.companyId,d.journal])).rows.length===1,'journal_inactif');
 }
}));
