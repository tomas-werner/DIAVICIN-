-- ERP-01B : PRÉPARÉ, NON EXÉCUTÉ. Base Preview FREE isolée, fictive, sauvegarde préalable.
-- Après schema.sql et rls-force-proof.sql, rôle de migration distinct de diavicin_app.
begin;
alter table public.records add column if not exists row_version integer not null default 1 check(row_version>=1);
create table if not exists public.record_lot_claims(
  company_id uuid not null references public.companies(id) on delete restrict,
  lot_id uuid not null,
  record_id uuid not null,
  primary key(company_id,lot_id),
  unique(company_id,record_id),
  foreign key(lot_id,company_id) references public.records(id,company_id) on delete restrict,
  foreign key(record_id,company_id) references public.records(id,company_id) on delete restrict,
  check(lot_id<>record_id)
);
create table if not exists public.audit_events(
  company_id uuid not null references public.companies(id) on delete restrict,
  seq bigint not null check(seq>=1),
  prev_hash text not null check(prev_hash='GENESIS' or prev_hash~'^[a-f0-9]{64}$'),
  hash text not null check(hash~'^[a-f0-9]{64}$'),
  actor_id uuid not null references public.app_users(id) on delete restrict,
  action text not null check(action~'^record\.(create|submit|approve|reject|return|close|cancel)$'),
  at_iso text not null,
  detail text not null,
  primary key(company_id,seq),
  unique(company_id,hash),
  foreign key(company_id,actor_id) references public.memberships(company_id,user_id) on delete restrict
);
alter table public.record_lot_claims enable row level security;
alter table public.record_lot_claims force row level security;
alter table public.audit_events enable row level security;
alter table public.audit_events force row level security;
drop policy if exists lot_claim_tenant on public.record_lot_claims;
create policy lot_claim_tenant on public.record_lot_claims
  for all to diavicin_app using(company_id=public.diavicin_company()) with check(company_id=public.diavicin_company());
drop policy if exists audit_events_tenant on public.audit_events;
create policy audit_events_tenant on public.audit_events
  for all to diavicin_app using(company_id=public.diavicin_company())
  with check(company_id=public.diavicin_company() and actor_id=nullif(current_setting('app.user_id',true),'')::uuid);
drop policy if exists app_user_self on public.app_users;
create policy app_user_self on public.app_users for select to diavicin_app
  using(id=nullif(current_setting('app.user_id',true),'')::uuid);
-- Ancien pack donnait UPDATE/DELETE audit ; réduire strictement le rôle serveur.
revoke all on public.companies,public.memberships,public.app_users,public.records,public.documents,public.audit_log,public.record_lot_claims,public.audit_events from diavicin_app,public;
grant select on public.companies,public.memberships,public.app_users to diavicin_app;
grant select,insert on public.records to diavicin_app;
grant update(status,row_version) on public.records to diavicin_app;
grant select,insert,delete on public.record_lot_claims to diavicin_app;
grant select,insert on public.audit_events to diavicin_app;
-- Aucun UPDATE/DELETE de l'audit, aucune suppression physique records, aucun accès GED générique.
commit;
-- Recette préalable : vérifier droits effectifs (y compris héritages), rôle non-propriétaire,
-- isolation A/B lecture/écriture, contexte absent, rollback audit/claim, deux connexions
-- réservant le même lot UUID, une seule commit, l'autre 409 ; aucune donnée conservée.
