-- Registre des décisions de recette. Un refus reste dans l'historique.
begin;
create table public.business_events(
 company_id uuid not null, domain text not null check(domain in ('referentiels','admin','workflow')),
 kind text not null check(kind ~ '^[a-z_]{2,32}$'), code text not null check(length(code) between 1 and 100),
 version int not null check(version>0), phase text not null check(phase in ('pending','approved','rejected')),
 author_id uuid not null, actor_id uuid not null,
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<=2000),
 recorded_at timestamptz not null default clock_timestamp(),
 primary key(company_id,domain,kind,code,version),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,actor_id) references public.memberships(company_id,user_id),
 check((phase='pending')=(author_id=actor_id))
);
alter table public.business_events enable row level security;
alter table public.business_events force row level security;
create policy business_role on public.business_events to diavicin_app
 using(company_id=public.diavicin_company() and exists(
   select 1 from public.memberships m where m.company_id=business_events.company_id
   and m.user_id=nullif(current_setting('app.user_id',true),'')::uuid
   and (m.role='admin' or (business_events.domain<>'admin' and m.role='reviewer'))));
create policy business_actor on public.business_events as restrictive for insert to diavicin_app
 with check(actor_id=nullif(current_setting('app.user_id',true),'')::uuid);
revoke all on public.business_events from public,diavicin_app;
grant select,insert(company_id,domain,kind,code,version,phase,author_id,actor_id,data) on public.business_events to diavicin_app;
create function public.check_business_event() returns trigger language plpgsql set search_path=pg_catalog as $$
declare prior public.business_events%rowtype;
begin
 select * into prior from public.business_events
 where (company_id,domain,kind,code)=(new.company_id,new.domain,new.kind,new.code)
 order by version desc limit 1;
 if new.version<>coalesce(prior.version,0)+1
    or (new.phase='pending' and prior.phase='pending')
    or (new.phase<>'pending' and (prior.phase is distinct from 'pending'
        or prior.data is distinct from new.data or prior.author_id is distinct from new.author_id))
 then raise exception 'transition_incoherente' using errcode='23514'; end if;
 return new;
end $$;
create trigger check_business_event before insert on public.business_events
 for each row execute function public.check_business_event();
commit;
