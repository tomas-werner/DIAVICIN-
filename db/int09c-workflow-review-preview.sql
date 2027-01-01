-- Registres d'intentions de workflow, sans changement de permission ni exécution.
begin;
create table public.workflow_circuit_drafts(
 company_id uuid not null references public.companies(id),id uuid not null,version int not null check(version>0),
 module text not null check(length(module) between 1 and 40),form text not null check(length(form) between 1 and 120),
 transition text not null check(transition in ('submit','approve','reject','return','close','cancel')),
 reviewer_role text not null check(reviewer_role in ('admin','reviewer','editor')),
 author_id uuid not null,approver_id uuid,status text not null check(status in ('Brouillon','Validé','Rejeté')),
 primary key(company_id,id,version),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,approver_id) references public.memberships(company_id,user_id),
 check(approver_id is null or approver_id<>author_id),check(status<>'Validé' or approver_id is not null)
);
create table public.workflow_delegation_drafts(
 company_id uuid not null references public.companies(id),id uuid not null,version int not null check(version>0),
 from_id uuid not null,to_id uuid not null,author_id uuid not null,approver_id uuid,
 module text not null check(length(module) between 1 and 40),form text not null check(length(form) between 1 and 120),
 action text not null check(action in ('approve','reject')),valid_from date not null,valid_to date not null,
 cap_cents bigint not null check(cap_cents>=0),status text not null check(status in ('Brouillon','Validé','Rejeté','Révoqué')),
 previous_version integer,
 primary key(company_id,id,version),
 unique(company_id,id,version,from_id,to_id),
 foreign key(company_id,id,previous_version,from_id,to_id) references public.workflow_delegation_drafts(company_id,id,version,from_id,to_id),
 check((version=1 and previous_version is null) or (version>1 and previous_version is not null and previous_version=version-1)),
 foreign key(company_id,from_id) references public.memberships(company_id,user_id),
 foreign key(company_id,to_id) references public.memberships(company_id,user_id),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,approver_id) references public.memberships(company_id,user_id),
 check(from_id<>to_id),check(valid_from<=valid_to),
 check(approver_id is null or (approver_id<>author_id and approver_id<>from_id and approver_id<>to_id)),
 check(status<>'Validé' or approver_id is not null)
);
alter table public.workflow_circuit_drafts enable row level security;
alter table public.workflow_circuit_drafts force row level security;
alter table public.workflow_delegation_drafts enable row level security;
alter table public.workflow_delegation_drafts force row level security;
create policy workflow_circuit_tenant_read on public.workflow_circuit_drafts for select to diavicin_app using(company_id=public.diavicin_company());
create policy workflow_delegation_tenant_read on public.workflow_delegation_drafts for select to diavicin_app using(company_id=public.diavicin_company() and (from_id=nullif(current_setting('app.user_id',true),'')::uuid or to_id=nullif(current_setting('app.user_id',true),'')::uuid));
revoke all on public.workflow_circuit_drafts,public.workflow_delegation_drafts from public,diavicin_app;
grant select(company_id,id,version,module,form,transition,reviewer_role,status) on public.workflow_circuit_drafts to diavicin_app;
grant select(company_id,id,version,module,form,action,valid_from,valid_to,status) on public.workflow_delegation_drafts to diavicin_app;
commit;
