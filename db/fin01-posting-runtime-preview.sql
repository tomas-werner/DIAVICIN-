-- FIN01 : autorise uniquement la lecture et l'insertion sous RLS sur la branche Preview.
-- Aucun UPDATE/DELETE n'est accordé au rôle applicatif; le ledger reste append-only.
begin;
do $$ declare t text; begin
 foreach t in array array['finance_periods','finance_accounts','finance_journals','finance_proposals','finance_postings','finance_lines'] loop
  if not (select relrowsecurity and relforcerowsecurity from pg_class where oid=format('public.%I',t)::regclass) then
   raise exception 'finance_rls_force_absent:%',t;
  end if;
 end loop;
end $$;
grant select on public.finance_periods,public.finance_accounts,public.finance_journals,
 public.finance_proposals,public.finance_postings,public.finance_lines to diavicin_app;
grant insert on public.finance_proposals,public.finance_postings,public.finance_lines to diavicin_app;
revoke update,delete,truncate,references,trigger on public.finance_periods,public.finance_accounts,
 public.finance_journals,public.finance_proposals,public.finance_postings,public.finance_lines from diavicin_app;
commit;
