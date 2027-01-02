begin;
create role diavicin_hr_executor nologin nosuperuser nocreatedb nocreaterole nobypassrls;
-- PostgreSQL 16+ non-superuser migration owner needs temporary SET membership.
grant diavicin_hr_executor to current_user with set true, inherit false;
grant usage,create on schema public to diavicin_hr_executor;
grant select on public.memberships,public.hr_access_grants to diavicin_hr_executor;
grant insert on public.hr_access_grants to diavicin_hr_executor;
create policy hr_executor_grant on public.hr_access_grants to diavicin_hr_executor
 using(company_id=public.diavicin_company()) with check(company_id=public.diavicin_company());
create function public.execute_hr_grant() returns trigger language plpgsql security definer set search_path=pg_catalog set row_security=on as $$
declare cid uuid:=public.diavicin_company(); subject uuid; employee uuid; act text; prior public.hr_access_grants%rowtype; enabled boolean; start_on date; end_on date;
begin
 if new.domain<>'admin' or new.kind<>'hr_grant' or new.phase<>'approved' then return new; end if;
 if cid is null or cid<>new.company_id or new.actor_id is distinct from nullif(current_setting('app.user_id',true),'')::uuid or
 (select count(*) from public.memberships where company_id=cid and role='admin' and user_id in(new.author_id,new.actor_id))<>2 then
 raise exception 'habilitation_admin_refusee' using errcode='42501'; end if;
 subject:=(new.data->>'subject')::uuid;employee:=(new.data->>'employee')::uuid;act:=new.data->>'permission';
 enabled:=new.data->>'state'='grant';start_on:=(new.data->>'from')::date;end_on:=(new.data->>'to')::date;
 if subject in(new.author_id,new.actor_id) or employee is null or act is null or act not in
 ('employee_read','employee_prepare','employee_approve','leave_review','payroll_read','payroll_prepare','payroll_approve') or
 new.code<>subject::text||'|'||employee::text||'|'||act or
 not exists(select 1 from public.memberships where company_id=cid and user_id=subject and role in ('admin','reviewer')) or
 new.data->>'state' not in ('grant','revoke') or start_on is null or end_on is null or start_on>end_on or end_on-start_on>366
 then raise exception 'habilitation_invalide' using errcode='23514'; end if;
 perform pg_advisory_xact_lock(hashtextextended(cid::text||'|hr',0));
 select * into prior from public.hr_access_grants where company_id=cid and subject_id=subject and employee_id=employee and action=act order by version desc limit 1;
 if not enabled and not found then raise exception 'habilitation_absente' using errcode='23514';end if;
 insert into public.hr_access_grants(company_id,id,version,subject_id,employee_id,action,status,active,valid_from,valid_to,author_id,approver_id)
 values(cid,coalesce(prior.id,gen_random_uuid()),coalesce(prior.version,0)+1,subject,employee,act,'Validé',enabled,start_on,end_on,new.author_id,new.actor_id);
 return new;
end $$;
alter function public.execute_hr_grant() owner to diavicin_hr_executor;
revoke create on schema public from diavicin_hr_executor;
revoke set option for diavicin_hr_executor from current_user;
revoke all on function public.execute_hr_grant() from public,diavicin_app;
create trigger execute_hr_grant after insert on public.business_events for each row execute function public.execute_hr_grant();
commit;
