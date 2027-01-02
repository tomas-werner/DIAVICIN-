-- The application retains read-only ledger grants. Only the approval trigger writes.
begin;
alter table public.business_events drop constraint business_events_domain_check;
alter table public.business_events add check(domain in ('referentiels','admin','workflow','finance'));
create role diavicin_finance_executor nologin nosuperuser nocreatedb nocreaterole nobypassrls;
-- PostgreSQL 16+ non-superuser migration owner needs temporary SET membership.
grant diavicin_finance_executor to current_user with set true, inherit false;
grant usage,create on schema public to diavicin_finance_executor;
grant select on public.records,public.finance_periods,public.finance_accounts,public.finance_journals,
 public.finance_proposals,public.finance_postings,public.finance_lines,public.memberships,public.business_events to diavicin_finance_executor;
grant update(id) on public.records,public.finance_proposals,public.finance_postings to diavicin_finance_executor;
grant update(status) on public.finance_periods to diavicin_finance_executor;
grant insert on public.finance_proposals,public.finance_postings,public.finance_lines to diavicin_finance_executor;
create policy finance_executor_decisions on public.business_events for select to diavicin_finance_executor
 using(company_id=public.diavicin_company() and domain='finance');
create function public.execute_finance_review() returns trigger
 language plpgsql security definer set search_path=pg_catalog set row_security=on as $$
declare r public.records%rowtype; p public.finance_postings%rowtype; per public.finance_periods%rowtype;
 cid uuid:=public.diavicin_company(); subject uuid:=nullif(current_setting('app.user_id',true),'')::uuid;
 d jsonb:=new.data; pid uuid; proposal uuid; src uuid; reverse uuid; amt bigint; debit text; credit text;
 period text:=d->>'period'; journal text:=d->>'journal'; day date; source_key text;
begin
 if new.domain<>'finance' then return new; end if;
 if cid is null or cid<>new.company_id or subject is distinct from new.actor_id or
    not exists(select 1 from public.memberships where company_id=cid and user_id=subject and role in ('admin','reviewer'))
 then raise exception 'acteur_finance_refuse' using errcode='42501'; end if;
 if new.phase<>'approved' then return new; end if;
 if period !~ '^FICTIF-[A-Z0-9-]{1,30}$' or period is null then raise exception 'periode_fictive_requise' using errcode='23514'; end if;
 select * into per from public.finance_periods where company_id=cid and code=period for update;
 if not found or per.status<>'Ouverte' then raise exception 'periode_non_ouverte' using errcode='23514'; end if;
 if new.kind='finance_close' then
   if new.code<>period or exists(select 1 from (select distinct on(kind,code) kind,code,phase,data from public.business_events
       where company_id=cid and domain='finance' order by kind,code,version desc) latest
       where phase='pending' and kind in ('finance_post','finance_reverse') and data->>'period'=period)
   then raise exception 'cloture_avec_propositions' using errcode='23514'; end if;
   update public.finance_periods set status='Clôturée' where company_id=cid and code=period;
   return new;
 end if;
 day:=(d->>'date')::date;
 if journal is null or journal !~ '^FICTIF-[A-Z0-9-]{1,30}$' or day is null then raise exception 'journal_fictif_requis' using errcode='23514'; end if;
 if new.kind='finance_post' then
   src:=(d->>'source')::uuid;
   debit:=d->>'debit';credit:=d->>'credit';amt:=(d->>'cents')::bigint;
   if new.code<>src::text or amt is null or amt<=0 or amt>100000000 or debit=credit or
     debit is null or credit is null or debit !~ '^FICTIF-[A-Z0-9-]{1,30}$' or credit !~ '^FICTIF-[A-Z0-9-]{1,30}$'
   then raise exception 'lignes_fictives_invalides' using errcode='23514'; end if;
   source_key:=encode(sha256(convert_to(cid::text||'|'||src::text,'UTF8')),'hex');
 elsif new.kind='finance_reverse' then
   reverse:=(d->>'posting')::uuid;
   select * into p from public.finance_postings where company_id=cid and id=reverse;
   if not found or p.reversal_of is not null or new.code<>reverse::text then raise exception 'contrepassation_refusee' using errcode='23514'; end if;
   src:=p.source_id;source_key:=encode(sha256(convert_to(cid::text||'|reverse|'||reverse::text,'UTF8')),'hex');
 else raise exception 'operation_finance_inconnue' using errcode='23514'; end if;
 select * into r from public.records where company_id=cid and id=src for share;
 if not found or r.status<>'Validé' or r.created_by is null or r.created_by=subject or
   coalesce(r.data->>'Référence','') !~ '^FICTIF-[A-Z0-9-]{1,30}$' or
   (new.kind='finance_post' and (r.amount_ttc is null or r.amount_ttc*100<>amt or r.row_version<>(d->>'sourceVersion')::integer)) or
   (new.kind='finance_reverse' and r.row_version<>p.source_version)
 then raise exception 'source_finance_refusee' using errcode='23514'; end if;
 insert into public.finance_proposals(company_id,source_id,source_version,source_creator,proposer,period_code,journal_code,entry_date,proposal_hash,source_key,payload)
 values(cid,src,r.row_version,r.created_by,new.author_id,period,journal,day,encode(sha256(convert_to(d::text,'UTF8')),'hex'),source_key,d) returning id into proposal;
 insert into public.finance_postings(company_id,proposal_id,source_id,source_version,period_code,journal_code,entry_date,source_creator,proposer,approver,source_key,reversal_of,currency,line_count)
 values(cid,proposal,src,r.row_version,period,journal,day,r.created_by,new.author_id,subject,source_key,reverse,'MAD',case when reverse is null then 2 else p.line_count end)
 returning id into pid;
 if reverse is null then
   insert into public.finance_lines values(cid,pid,1,debit,amt,0),(cid,pid,2,credit,0,amt);
 else
   insert into public.finance_lines select cid,pid,line_no,account_code,credit_cents,debit_cents from public.finance_lines where company_id=cid and posting_id=reverse;
 end if;
 return new;
end $$;
alter function public.execute_finance_review() owner to diavicin_finance_executor;
revoke create on schema public from diavicin_finance_executor;
revoke set option for diavicin_finance_executor from current_user;
revoke all on function public.execute_finance_review() from public,diavicin_app;
create trigger execute_finance_review after insert on public.business_events for each row execute function public.execute_finance_review();
commit;
