-- Dossiers synthétiques exclusivement, pas d'identité civile, pas de paie calculée.
begin;
create table public.hr_test_dossiers(
 company_id uuid not null references public.companies(id),id uuid not null,employee_id uuid not null,
 kind text not null check(kind in ('employee','recruitment','contract','evaluation','training','leave','payroll_component','payslip','social','paid_leave','advance','declaration')),
 version integer not null check(version>0),previous_version integer,data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<=2000),
 status text not null check(status in ('Brouillon','En attente validation','Validé','Rejeté')),
 synthetic boolean not null check(synthetic),primary key(company_id,id,version),unique(company_id,id,version,employee_id,kind),
 foreign key(company_id,id,previous_version,employee_id,kind) references public.hr_test_dossiers(company_id,id,version,employee_id,kind),
 check((version=1 and previous_version is null) or (version>1 and previous_version is not null and previous_version=version-1))
);
alter table public.hr_test_dossiers enable row level security;
alter table public.hr_test_dossiers force row level security;
create policy hr_test_dossier_read on public.hr_test_dossiers for select to diavicin_app using(
 company_id=public.diavicin_company() and synthetic and exists(
 select 1 from (select distinct on(employee_id,action) employee_id,action,status,active,valid_from,valid_to from public.hr_access_grants
 where company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid order by employee_id,action,version desc) latest
 where latest.employee_id=hr_test_dossiers.employee_id and latest.action=case
 when hr_test_dossiers.kind in ('employee','recruitment','contract','evaluation','training') then 'employee_read'
 when hr_test_dossiers.kind in ('leave','paid_leave') then 'leave_review'
 else 'payroll_read' end and latest.status='Validé' and latest.active and current_date between latest.valid_from and latest.valid_to
 ));
revoke all on public.hr_test_dossiers from public,diavicin_app;
grant select(company_id,id,employee_id,kind,version,data,status,synthetic) on public.hr_test_dossiers to diavicin_app;
commit;
