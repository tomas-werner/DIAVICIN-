-- DIAVICIN lot 236 — pack Neon/RLS PRÉPARÉ, NON EXÉCUTÉ, aucun secret.
-- À appliquer seulement après : DATABASE_URL en saisie sécurisée (env chiffrée),
-- sauvegarde fraîche, puis preuve tenant A/B ci-dessous et restauration testée.
-- Le mot de passe du rôle applicatif se définit hors fichier, en saisie sécurisée.
begin;
do $$ begin
  if not exists (select 1 from pg_roles where rolname='diavicin_app') then
    create role diavicin_app login nosuperuser nocreatedb nocreaterole nobypassrls;
  end if;
end $$;
-- PostgreSQL managé interdit ALTER ROLE NOSUPERUSER même si déjà faux.
-- Ne jamais tenter de rétrograder silencieusement un rôle existant : fail closed.
do $$ begin
  if not exists (
    select 1 from pg_roles r where r.rolname='diavicin_app' and r.rolcanlogin
    and not (r.rolsuper or r.rolcreatedb or r.rolcreaterole or r.rolbypassrls or r.rolreplication)
    and not exists(select 1 from pg_roles p where
      (p.rolsuper or p.rolcreatedb or p.rolcreaterole or p.rolbypassrls or p.rolreplication)
      and pg_has_role(r.oid,p.oid,'MEMBER'))
  ) then raise exception 'role_applicatif_non_conforme' using errcode='42501';
  end if;
end $$;
revoke all on all tables in schema public from public;
grant usage on schema public to diavicin_app;
grant select,insert,update,delete on companies,memberships,records,audit_log,documents to diavicin_app;
grant select on app_users to diavicin_app;
alter table companies force row level security;
alter table app_users force row level security;
alter table memberships force row level security;
alter table records force row level security;
alter table audit_log force row level security;
alter table documents force row level security;
commit;
-- Preuve tenant A/B (session rôle diavicin_app, variables psql fournies hors fichier) :
-- begin; select set_config('app.company_id', :'company_a', true);
-- insert into records(company_id,module,form) values (:'company_a','preuve','tenant-a');
-- select set_config('app.company_id', :'company_b', true);
-- select count(*) from records; -- attendu : 0 ligne du tenant A
-- insert into records(company_id,module,form) values (:'company_a','preuve','fuite'); -- attendu : refus RLS
-- rollback; -- aucune donnée de preuve conservée
