begin;
-- Les décisions internes sont la file. L'unicité couvre les tentatives concurrentes.
create unique index workflow_once on public.business_events(company_id,kind,code)
 where domain='workflow' and phase='approved' and kind in ('reminder_queue','notice_queue');
create view public.workflow_queue with (security_invoker=true) as
 select company_id,kind,code,recorded_at,data->>'due' as due,data->>'event' as event,
  data->>'record' as record_id from public.business_events
 where domain='workflow' and phase='approved' and kind in ('reminder_queue','notice_queue');
grant select on public.workflow_queue to diavicin_app;
create function public.enforce_workflow_scope() returns trigger language plpgsql set search_path=pg_catalog as $$
declare circuit jsonb; delegation jsonb; subject uuid:=nullif(current_setting('app.user_id',true),'')::uuid;
begin
 if old.status<>'En attente validation' or new.status not in ('Validé','Rejeté') then return new; end if;
 if subject is null or subject=old.created_by or not exists(
    select 1 from public.memberships where company_id=old.company_id and user_id=subject and role in ('admin','reviewer'))
 then raise exception 'revue_interdite' using errcode='42501'; end if;
 select data into circuit from public.business_events where company_id=old.company_id and domain='workflow'
   and kind='circuit' and phase='approved' and code=old.id::text order by version desc limit 1;
 if circuit is null then return new; end if;
 select data into delegation from public.business_events where company_id=old.company_id and domain='workflow'
   and kind='delegation' and phase='approved' and code=old.id::text order by version desc limit 1;
 if not coalesce(current_date<=(circuit->>'due')::date and
   (circuit->>'reviewer'=subject::text or (delegation->>'reviewer'=circuit->>'reviewer'
     and delegation->>'delegate'=subject::text and current_date between (delegation->>'from')::date and (delegation->>'due')::date)),false)
 then raise exception 'hors_circuit' using errcode='42501'; end if;
 return new;
end $$;
create trigger workflow_scope before update of status on public.records
 for each row execute function public.enforce_workflow_scope();
commit;
