begin;
-- Pas d'auteur supposé pour les anciens brouillons.
do $$ declare t text; begin
 foreach t in array array['saas_test_tenants','saas_test_subscriptions','saas_test_support'] loop
   execute format('alter table public.%I add column author_id uuid',t);
   execute format('alter table public.%I alter column author_id set default nullif(current_setting(''app.user_id'',true),'''')::uuid',t);
   execute format('alter table public.%I add foreign key(company_id,author_id) references public.memberships(company_id,user_id)',t);
   execute format('create policy saas_author on public.%I as restrictive for insert to diavicin_app with check(author_id=nullif(current_setting(''app.user_id'',true),'''')::uuid)',t);
 end loop;
end $$;
create table public.saas_cycles(
 company_id uuid not null,kind text not null check(kind in ('tenants','subscriptions','support')),
 object_id uuid not null,version integer not null check(version>0),actor_id uuid not null,
 phase text not null check(phase in ('active','disabled','suspended','cancelled','open','resolved','closed')),
 recorded_at timestamptz not null default clock_timestamp(),
 primary key(company_id,kind,object_id,version),
 foreign key(company_id,actor_id) references public.memberships(company_id,user_id)
);
alter table public.saas_cycles enable row level security;
alter table public.saas_cycles force row level security;
revoke all on public.saas_cycles from public,diavicin_app;
grant select,insert(company_id,kind,object_id,version,actor_id,phase) on public.saas_cycles to diavicin_app;
create policy saas_cycles_tenant on public.saas_cycles to diavicin_app using(company_id=public.diavicin_company())
 with check(company_id=public.diavicin_company() and actor_id=nullif(current_setting('app.user_id',true),'')::uuid
 and exists(select 1 from public.memberships m where m.company_id=saas_cycles.company_id and m.user_id=saas_cycles.actor_id and m.role='admin'));
create function public.saas_cycle_guard() returns trigger language plpgsql set search_path=pg_catalog as $$
declare creator uuid; initial_state text; prior public.saas_cycles%rowtype;
begin
 if new.kind not in ('tenants','subscriptions','support') then raise exception 'cycle_inconnu'; end if;
 execute format('select author_id,state from public.%I where company_id=$1 and id=$2','saas_test_'||new.kind)
   into creator,initial_state using new.company_id,new.object_id;
 select * into prior from public.saas_cycles where company_id=new.company_id and kind=new.kind
   and object_id=new.object_id order by version desc limit 1;
 if creator is null or creator=new.actor_id or new.version<>coalesce(prior.version,0)+1 or
    (new.kind,coalesce(prior.phase,initial_state),new.phase) not in (
      ('tenants','draft','active'),('tenants','active','disabled'),('subscriptions','draft','active'),
      ('subscriptions','active','suspended'),('subscriptions','active','cancelled'),
      ('subscriptions','suspended','active'),('subscriptions','suspended','cancelled'),
      ('support','draft','open'),('support','open','resolved'),('support','resolved','closed'))
 then raise exception 'cycle_invalide' using errcode='23514'; end if;
 return new;
end $$;
create trigger saas_guard before insert on public.saas_cycles for each row execute function public.saas_cycle_guard();
commit;
