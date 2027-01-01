-- Métadonnées d'empreinte uniquement, aucun octet ni identifiant fournisseur.
-- Registre append-only ; l'application peut uniquement consulter des agrégats.
begin;
create unique index if not exists documents_tenant_id_unique on public.documents(company_id,id);
create table if not exists public.ged_document_versions(
 company_id uuid not null, document_id uuid not null,version integer not null check(version>0),
 sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
 previous_version integer,previous_sha256 text,
 created_at timestamptz not null default now(),
 primary key(company_id,document_id,version),
 unique(company_id,document_id,version,sha256),
 unique(company_id,document_id,sha256),
 foreign key(company_id,document_id) references public.documents(company_id,id) on delete restrict,
 foreign key(company_id,document_id,previous_version,previous_sha256) references public.ged_document_versions(company_id,document_id,version,sha256) on delete restrict,
 check((version=1 and previous_version is null and previous_sha256 is null) or
 (version>1 and previous_version is not null and previous_version=version-1 and previous_sha256 is not null and previous_sha256<>sha256))
);
alter table public.ged_document_versions enable row level security;
alter table public.ged_document_versions force row level security;
create policy ged_versions_tenant_read on public.ged_document_versions for select to diavicin_app using(company_id=public.diavicin_company());
revoke all on public.ged_document_versions from public,diavicin_app;
grant select(company_id,document_id,version) on public.ged_document_versions to diavicin_app;
create function public.diavicin_ged_version_immutable() returns trigger language plpgsql as $$begin raise exception 'version_ged_immutable' using errcode='42501'; end$$;
create trigger ged_version_immutable before update or delete on public.ged_document_versions for each row execute function public.diavicin_ged_version_immutable();
commit;
