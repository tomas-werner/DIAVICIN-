-- Restaurer le contrat INT-02A : le lecteur ne peut écrire ni lire les auteurs.
-- Les droits historiques FIN01 faisaient refuser toutes les consultations au runtime.
begin;
revoke insert,select on public.finance_proposals,public.finance_postings,public.finance_lines,
 public.finance_accounts,public.finance_journals,public.finance_periods from diavicin_app;
grant select(company_id,code,label,active,postable) on public.finance_accounts to diavicin_app;
grant select(company_id,code,label,active) on public.finance_journals to diavicin_app;
grant select(company_id,code,starts_on,ends_on,status) on public.finance_periods to diavicin_app;
grant select(company_id,id,entry_date,period_code,journal_code,currency,line_count,reversal_of) on public.finance_postings to diavicin_app;
grant select(company_id,posting_id,line_no,account_code,debit_cents,credit_cents) on public.finance_lines to diavicin_app;
commit;
