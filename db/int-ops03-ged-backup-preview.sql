-- Manifeste de preuve et dossiers GED limités au sujet. Aucun octet ni signature réelle.
begin;
create table public.backup_test_manifests(
 company_id uuid not null references public.companies(id),id uuid not null,
 method text not null check(method in ('pglite_encrypted_fixture','isolated_pitr')),
 restore_verified boolean not null,record_count int not null check(record_count>=0),
 duration_ms bigint not null check(duration_ms>=0),created_at timestamptz not null default now(),primary key(company_id,id)
);
create table public.ged_review_scopes(
 company_id uuid not null,document_id uuid not null,document_version int not null,subject_id uuid not null,active boolean not null default false,
 primary key(company_id,document_id,document_version,subject_id),
 foreign key(company_id,document_id,document_version) references public.ged_document_versions(company_id,document_id,version),
 foreign key(company_id,subject_id) references public.memberships(company_id,user_id)
);
create table public.ged_review_intents(
 company_id uuid not null,id uuid not null,document_id uuid not null,document_version int not null,subject_id uuid not null,
 kind text not null check(kind in ('classification','signature_intent')),
 category text,created_at timestamptz not null default now(),
 primary key(company_id,id),foreign key(company_id,document_id,document_version,subject_id) references public.ged_review_scopes(company_id,document_id,document_version,subject_id),
 check((kind='classification' and category is not null and category in ('contrat','facture','courrier','technique','autre')) or (kind='signature_intent' and category is null))
);
alter table public.backup_test_manifests enable row level security;
alter table public.backup_test_manifests force row level security;
alter table public.ged_review_scopes enable row level security;
alter table public.ged_review_scopes force row level security;
alter table public.ged_review_intents enable row level security;
alter table public.ged_review_intents force row level security;
create policy backup_manifest_tenant on public.backup_test_manifests for select to diavicin_app using(company_id=public.diavicin_company());
create policy ged_review_scope_self on public.ged_review_scopes for select to diavicin_app using(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and active);
create policy ged_review_intent_self on public.ged_review_intents for all to diavicin_app using(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and exists(select 1 from public.ged_review_scopes s where s.company_id=ged_review_intents.company_id and s.document_id=ged_review_intents.document_id and s.document_version=ged_review_intents.document_version and s.subject_id=ged_review_intents.subject_id and s.active)) with check(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and exists(select 1 from public.ged_review_scopes s where s.company_id=ged_review_intents.company_id and s.document_id=ged_review_intents.document_id and s.document_version=ged_review_intents.document_version and s.subject_id=ged_review_intents.subject_id and s.active));
revoke all on public.backup_test_manifests,public.ged_review_scopes,public.ged_review_intents from public,diavicin_app;
grant select on public.backup_test_manifests,public.ged_review_scopes,public.ged_review_intents to diavicin_app;
grant insert on public.ged_review_intents to diavicin_app;
commit;
