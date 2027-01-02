begin;
create function public.saas_quota_guard() returns trigger language plpgsql set search_path=pg_catalog as $$
declare tenant uuid; plan uuid; tenant_state text; limit_seats integer; used bigint;
begin
 perform pg_advisory_xact_lock(hashtextextended(new.company_id::text||'|saas',0));
 if new.kind='subscriptions' and new.phase='active' then
   select tenant_id,plan_id into tenant,plan from public.saas_test_subscriptions where company_id=new.company_id and id=new.object_id;
   select coalesce((select phase from public.saas_cycles where company_id=new.company_id and kind='tenants' and object_id=tenant order by version desc limit 1),state)
    into tenant_state from public.saas_test_tenants where company_id=new.company_id and id=tenant;
   select seat_limit into limit_seats from public.saas_test_plans where company_id=new.company_id and id=plan and price_cents=0;
   select coalesce(max(declared_value),0) into used from public.saas_test_consumption where company_id=new.company_id and tenant_id=tenant and metric='seats';
   if tenant_state is distinct from 'active' or limit_seats is null or used>limit_seats then raise exception 'quota_saas_refuse' using errcode='23514';end if;
 elsif new.kind='tenants' and new.phase='disabled' then tenant:=new.object_id;
 else return new; end if;
 if exists(select 1 from public.saas_test_subscriptions s where s.company_id=new.company_id and s.tenant_id=tenant and
 (select phase from public.saas_cycles where company_id=s.company_id and kind='subscriptions' and object_id=s.id order by version desc limit 1)='active')
 then raise exception 'abonnement_actif' using errcode='23514'; end if;
 return new;
end $$;
create trigger saas_quota_guard before insert on public.saas_cycles for each row execute function public.saas_quota_guard();
create function public.lock_saas_usage() returns trigger language plpgsql set search_path=pg_catalog as $$
begin perform pg_advisory_xact_lock(hashtextextended(new.company_id::text||'|saas',0));return new;end $$;
create trigger lock_saas_usage before insert on public.saas_test_consumption for each row execute function public.lock_saas_usage();
commit;
