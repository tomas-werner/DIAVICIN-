-- Rattachement explicite et contrôlé par l'administrateur des données.
begin;
alter table public.portal_dossiers add unique(company_id,id,subject_id,kind);
create table public.portal_bindings(
 company_id uuid not null,dossier_id uuid not null,subject_id uuid not null,kind text not null,
 record_id uuid not null,record_version integer not null check(record_version>0),
 primary key(company_id,dossier_id),
 foreign key(company_id,dossier_id,subject_id,kind) references public.portal_dossiers(company_id,id,subject_id,kind),
 foreign key(record_id,company_id) references public.records(id,company_id)
);
create table public.portal_withdrawals(
 company_id uuid not null,dossier_id uuid not null,subject_id uuid not null,
 withdrawn_at timestamptz not null default clock_timestamp(),primary key(company_id,dossier_id),
 foreign key(company_id,dossier_id,subject_id) references public.portal_dossiers(company_id,id,subject_id)
);
alter table public.portal_bindings enable row level security;
alter table public.portal_bindings force row level security;
alter table public.portal_withdrawals enable row level security;
alter table public.portal_withdrawals force row level security;
revoke all on public.portal_bindings,public.portal_withdrawals from public,diavicin_app;
grant select(company_id,dossier_id,subject_id,kind) on public.portal_bindings to diavicin_app;
grant select,insert(company_id,dossier_id,subject_id) on public.portal_withdrawals to diavicin_app;
create policy withdrawal_self on public.portal_withdrawals to diavicin_app
 using(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid);
create policy binding_self on public.portal_bindings for select to diavicin_app
 using(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid
 and exists(select 1 from public.records r where r.company_id=portal_bindings.company_id
   and r.id=portal_bindings.record_id and r.row_version=portal_bindings.record_version and r.status='Validé'
   and (portal_bindings.kind,r.module,r.form) in (
    ('buyer','crm','Clients / acquéreurs'),('tenant','locatif','Baux'),
    ('coowner','syndic','Copropriétaires'),('supplier','achats','Fournisseurs'))));
create policy canonical_dossier on public.portal_dossiers as restrictive for select to diavicin_app using(
 exists(select 1 from public.portal_bindings b where b.company_id=portal_dossiers.company_id
   and b.dossier_id=portal_dossiers.id and b.subject_id=portal_dossiers.subject_id and b.kind=portal_dossiers.kind)
 and not exists(select 1 from public.portal_withdrawals w where w.company_id=portal_dossiers.company_id
   and w.dossier_id=portal_dossiers.id and w.subject_id=portal_dossiers.subject_id));
commit;
