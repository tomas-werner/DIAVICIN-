begin;
create role diavicin_portal_executor nologin nosuperuser nocreatedb nocreaterole nobypassrls;
-- PostgreSQL 16+ non-superuser migration owner needs temporary SET membership.
grant diavicin_portal_executor to current_user with set true, inherit false;
grant usage,create on schema public to diavicin_portal_executor;
grant select on public.memberships,public.records,public.portal_dossiers,public.portal_bindings to diavicin_portal_executor;
grant insert on public.portal_dossiers,public.portal_bindings to diavicin_portal_executor;
create policy portal_executor_dossiers on public.portal_dossiers to diavicin_portal_executor
 using(company_id=public.diavicin_company()) with check(company_id=public.diavicin_company());
create policy portal_executor_bindings on public.portal_bindings to diavicin_portal_executor
 using(company_id=public.diavicin_company()) with check(company_id=public.diavicin_company());
create unique index portal_one_source_kind on public.portal_bindings(company_id,kind,record_id);
create function public.execute_portal_link() returns trigger language plpgsql security definer set search_path=pg_catalog set row_security=on as $$
declare cid uuid:=public.diavicin_company(); subject uuid; dossier uuid; ref text; k text; src uuid; v integer; r public.records%rowtype;
begin
 if new.domain<>'admin' or new.kind<>'portal_link' or new.phase<>'approved' then return new; end if;
 if cid is null or cid<>new.company_id or new.actor_id is distinct from nullif(current_setting('app.user_id',true),'')::uuid or
 (select count(*) from public.memberships where company_id=cid and role='admin' and user_id in(new.author_id,new.actor_id))<>2
 then raise exception 'liaison_admin_refusee' using errcode='42501'; end if;
 subject:=(new.data->>'subject')::uuid;dossier:=(new.data->>'dossier')::uuid;src:=(new.data->>'record')::uuid;
 k:=new.data->>'kind';ref:=new.data->>'ref';v:=(new.data->>'recordVersion')::int;
 if new.code<>dossier::text or subject in(new.author_id,new.actor_id) or ref is null or ref !~ '^FICTIF-[A-Z0-9-]{1,30}$' or
  not exists(select 1 from public.memberships where company_id=cid and user_id=subject and role in ('viewer','editor'))
 then raise exception 'sujet_portail_refuse' using errcode='23514'; end if;
 select * into r from public.records where company_id=cid and id=src;
 if not found or r.status<>'Validé' or r.row_version<>v or r.data->>'Référence' is distinct from ref or
   not coalesce((k,r.module,r.form) in (('buyer','crm','Clients / acquéreurs'),('tenant','locatif','Baux'),('coowner','syndic','Copropriétaires'),('supplier','achats','Fournisseurs')),false)
 then raise exception 'source_portail_refusee' using errcode='23514'; end if;
 insert into public.portal_dossiers(company_id,id,subject_id,kind,external_ref,status,active) values(cid,dossier,subject,k,ref,'En cours',true) on conflict do nothing;
 if not exists(select 1 from public.portal_dossiers where company_id=cid and id=dossier and subject_id=subject and kind=k and external_ref=ref and active)
 then raise exception 'dossier_portail_incompatible' using errcode='23514'; end if;
 insert into public.portal_bindings values(cid,dossier,subject,k,src,v);
 return new;
end $$;
alter function public.execute_portal_link() owner to diavicin_portal_executor;
revoke create on schema public from diavicin_portal_executor;
revoke set option for diavicin_portal_executor from current_user;
revoke all on function public.execute_portal_link() from public,diavicin_app;
create trigger execute_portal_link after insert on public.business_events for each row execute function public.execute_portal_link();
commit;
