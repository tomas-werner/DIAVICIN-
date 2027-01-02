begin;
alter table public.hr_access_grants drop constraint hr_access_grants_action_check;
alter table public.hr_access_grants add constraint hr_access_grants_action_check check(action in
 ('employee_read','employee_prepare','employee_approve','leave_review','payroll_prepare','payroll_approve','payroll_read','payroll_export','payroll_aggregate'));
alter table public.hr_test_dossiers add column author_id uuid,add column actor_id uuid,
 add foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 add foreign key(company_id,actor_id) references public.memberships(company_id,user_id);
grant select(author_id),insert(company_id,kind,id,employee_id,version,previous_version,data,status,synthetic,author_id,actor_id)
 on public.hr_test_dossiers to diavicin_app;
create policy scoped_hr_act on public.hr_test_dossiers for insert to diavicin_app with check(
 company_id=public.diavicin_company() and synthetic and author_id is not null
 and actor_id=nullif(current_setting('app.user_id',true),'')::uuid
 and ((status='En attente validation' and actor_id=author_id) or (status in ('Validé','Rejeté') and actor_id<>author_id))
 and exists(select 1 from (select distinct on(employee_id,action) employee_id,action,active,valid_from,valid_to,status
  from public.hr_access_grants where company_id=public.diavicin_company()
   and subject_id=nullif(current_setting('app.user_id',true),'')::uuid order by employee_id,action,version desc) g
  where g.status='Validé' and g.active and current_date between g.valid_from and g.valid_to
  and g.employee_id=hr_test_dossiers.employee_id and g.action=
    (case when hr_test_dossiers.kind in ('employee','recruitment','contract','evaluation','training','leave')
       then 'employee_' else 'payroll_' end)||
    (case when hr_test_dossiers.status='En attente validation' then 'prepare' else 'approve' end)));
create function public.hr_chain_guard() returns trigger language plpgsql set search_path=pg_catalog as $$
declare prior public.hr_test_dossiers%rowtype;
begin
 if new.actor_id is null and new.author_id is null then return new; end if;
 select id,version,status,author_id,data into prior.id,prior.version,prior.status,prior.author_id,prior.data
 from public.hr_test_dossiers where company_id=new.company_id and id=new.id order by version desc limit 1;
 if new.version<>coalesce(prior.version,0)+1 or
   (new.status='En attente validation' and prior.status='En attente validation') or
   (new.status<>'En attente validation' and (prior.status is distinct from 'En attente validation'
    or prior.author_id is distinct from new.author_id or prior.data is distinct from new.data))
 then raise exception 'acte_incoherent' using errcode='23514'; end if;
 return new;
end $$;
create trigger hr_chain before insert on public.hr_test_dossiers for each row execute function public.hr_chain_guard();
commit;
