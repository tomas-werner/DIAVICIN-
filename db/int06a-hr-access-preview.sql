-- NON EXÉCUTÉ. Registre d'habilitations fictives ; aucun dossier salarié/paie stocké ici.
begin;
create table if not exists public.hr_access_grants(
 company_id uuid not null references public.companies(id), id uuid not null, version integer not null check(version>0),
 subject_id uuid not null,employee_id uuid,action text not null check(action in ('employee_read','leave_review','payroll_prepare','payroll_approve','payroll_read','payroll_export','payroll_aggregate')),
 status text not null check(status in ('Brouillon','Validé','Rejeté')),active boolean not null default false,
 valid_from date not null,valid_to date not null,author_id uuid not null,approver_id uuid,
 primary key(company_id,id,version),foreign key(company_id,subject_id) references public.memberships(company_id,user_id),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,approver_id) references public.memberships(company_id,user_id),
 check(valid_from<=valid_to),check(author_id<>subject_id),check(approver_id is null or (approver_id<>author_id and approver_id<>subject_id)),
 check(status<>'Validé' or approver_id is not null),check((action='payroll_aggregate')=(employee_id is null)),
 check(employee_id is null or employee_id<>'00000000-0000-0000-0000-000000000000'::uuid)
);
create unique index if not exists hr_access_scope_version on public.hr_access_grants(company_id,subject_id,action,(coalesce(employee_id,'00000000-0000-0000-0000-000000000000'::uuid)),version);
alter table public.hr_access_grants enable row level security;
alter table public.hr_access_grants force row level security;
drop policy if exists hr_own_grant_read on public.hr_access_grants;
create policy hr_own_grant_read on public.hr_access_grants for select to diavicin_app
 using (company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid);
revoke all on public.hr_access_grants from public,diavicin_app;
grant select(company_id,subject_id,employee_id,action,version,status,active,valid_from,valid_to) on public.hr_access_grants to diavicin_app;
-- Aucun droit de création/validation d'habilitation ni de consultation RH individuelle.
commit;
