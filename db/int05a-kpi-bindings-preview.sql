-- NON EXÉCUTÉ. Registre des mappings, sans valeurs, snapshots ni accès aux sources.
begin;
create table if not exists public.bi_kpi_bindings(
 company_id uuid not null references public.companies(id), id uuid not null, version integer not null check(version>0),
 scope_id uuid not null,kpi_code text not null check(kpi_code~'^KPI-[0-9]{3}$'),
 dictionary_version text not null,dictionary_hash text not null check(dictionary_hash~'^[a-f0-9]{64}$'),
 valid_from date not null,valid_to date not null,max_age_days integer not null check(max_age_days>0),
 variables jsonb not null check(jsonb_typeof(variables)='array' and jsonb_array_length(variables) between 1 and 2),
 status text not null check(status in ('Brouillon','Validé','Rejeté')), owner_id uuid not null,validator_id uuid,
 primary key(company_id,id,version),unique(company_id,scope_id,kpi_code,version),
 foreign key(company_id,owner_id) references public.memberships(company_id,user_id),
 foreign key(company_id,validator_id) references public.memberships(company_id,user_id),
 check(valid_from<=valid_to),check(validator_id is null or owner_id<>validator_id),check(status<>'Validé' or validator_id is not null)
);
alter table public.bi_kpi_bindings enable row level security;
alter table public.bi_kpi_bindings force row level security;
drop policy if exists bi_binding_tenant on public.bi_kpi_bindings;
create policy bi_binding_tenant on public.bi_kpi_bindings for select to diavicin_app using (company_id=public.diavicin_company());
revoke all on public.bi_kpi_bindings from public,diavicin_app;
grant select(company_id,scope_id,kpi_code,version,dictionary_version,dictionary_hash,status,valid_from,valid_to) on public.bi_kpi_bindings to diavicin_app;
-- Variables, propriétaires et validateurs non exposés ; aucune mutation ni calcul de KPI.
commit;
