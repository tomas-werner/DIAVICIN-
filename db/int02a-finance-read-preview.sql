-- NON EXÉCUTÉ. À appliquer exclusivement sur la base de recette fictive après ERP-02A
-- et preuve RLS, droits restreints et validation de la politique finance.
begin;
grant select(company_id,code,label,active,postable) on public.finance_accounts to diavicin_app;
grant select(company_id,code,label,active) on public.finance_journals to diavicin_app;
grant select(company_id,code,starts_on,ends_on,status) on public.finance_periods to diavicin_app;
grant select(company_id,id,entry_date,period_code,journal_code,currency,line_count,reversal_of) on public.finance_postings to diavicin_app;
grant select(company_id,posting_id,line_no,account_code,debit_cents,credit_cents) on public.finance_lines to diavicin_app;
-- Aucun droit sur les propositions, les approbateurs, les sources ou l'écriture comptable.
commit;
