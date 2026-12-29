-- DIAVICIN — schéma initial sans données (Supabase/Neon PostgreSQL)
-- Lot 125 (revue) : contraintes tenant renforcées avant toute migration réelle.
-- Aucune migration n'est prouvée tant que Neon + preuve tenant A/B + sauvegarde
-- restaurée ne sont pas effectuées ; production NO-GO.
create extension if not exists pgcrypto;
create table if not exists companies(id uuid primary key default gen_random_uuid(),name text not null check (btrim(name)<>''),created_at timestamptz not null default now());
create table if not exists app_users(id uuid primary key default gen_random_uuid(),email text unique not null check (position('@' in email)>1),display_name text not null,role text not null check (role in ('admin','reviewer','editor','viewer')),is_admin boolean not null default false,active boolean not null default true,created_at timestamptz not null default now());
create table if not exists memberships(company_id uuid not null references companies(id) on delete restrict,user_id uuid not null references app_users(id) on delete restrict,role text not null check (role in ('admin','reviewer','editor','viewer')),primary key(company_id,user_id));
create table if not exists records(id uuid primary key default gen_random_uuid(),company_id uuid not null references companies(id) on delete restrict,module text not null check (btrim(module)<>''),form text not null check (btrim(form)<>''),status text not null default 'Brouillon' check (status in ('Brouillon','En cours','En attente validation','Validé','Rejeté','Clôturé','Annulé')),data jsonb not null default '{}' check (jsonb_typeof(data)='object'),amount_ht numeric(18,2),vat_rate numeric(7,4) check (vat_rate is null or vat_rate>=0),amount_ttc numeric(18,2),created_by uuid references app_users(id) on delete restrict,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),idempotency_key text,unique(company_id,idempotency_key),unique(id,company_id));
create index if not exists records_company_module_idx on records(company_id,module,form,status);
create table if not exists audit_log(id bigint generated always as identity primary key,company_id uuid not null references companies(id) on delete restrict,user_id uuid references app_users(id) on delete restrict,action text not null check (btrim(action)<>''),target text,details jsonb not null default '{}' check (jsonb_typeof(details)='object'),created_at timestamptz not null default now());
create table if not exists documents(id uuid primary key default gen_random_uuid(),company_id uuid not null references companies(id) on delete restrict,record_id uuid,provider text not null default 'cloudinary',public_id text,sha256 text check (sha256 is null or sha256 ~ '^[a-f0-9]{64}$'),ocr_status text not null default 'a_verifier' check (ocr_status in ('a_verifier','approuve','rejete')),created_at timestamptz not null default now(),foreign key(record_id,company_id) references records(id,company_id) on delete restrict);
create or replace function diavicin_touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at=now(); return new; end $$;
drop trigger if exists records_touch_updated_at on records;
create trigger records_touch_updated_at before update on records for each row execute function diavicin_touch_updated_at();
alter table companies enable row level security;alter table memberships enable row level security;alter table records enable row level security;alter table audit_log enable row level security;alter table documents enable row level security;
-- Policies détaillées par rôle à appliquer avec Supabase Auth avant données réelles.
-- Lot 3 : policies RLS fail-closed (à prouver tenant A/B avant données réelles, FORCE après sauvegarde)
-- Le rôle applicatif positionne app.company_id par transaction ; sans contexte, aucun accès.
create or replace function diavicin_company() returns uuid language sql stable as
$$ select nullif(current_setting('app.company_id', true), '')::uuid $$;
drop policy if exists records_tenant on records;
create policy records_tenant on records using (company_id = diavicin_company()) with check (company_id = diavicin_company());
drop policy if exists memberships_tenant on memberships;
create policy memberships_tenant on memberships using (company_id = diavicin_company()) with check (company_id = diavicin_company());
drop policy if exists audit_tenant on audit_log;
create policy audit_tenant on audit_log using (company_id = diavicin_company()) with check (company_id = diavicin_company());
drop policy if exists documents_tenant on documents;
create policy documents_tenant on documents using (company_id = diavicin_company()) with check (company_id = diavicin_company());
drop policy if exists companies_self on companies;
create policy companies_self on companies using (id = diavicin_company()) with check (id = diavicin_company());
alter table app_users enable row level security;
-- app_users : aucun accès Data API direct ; lecture via rôle applicatif serveur uniquement.
-- Idempotence par tenant : unique(company_id,idempotency_key) ci-dessus
-- (pas d'unicité globale inter-tenants).
