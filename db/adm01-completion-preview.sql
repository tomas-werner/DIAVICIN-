begin;
-- Administrators see the revocation journal of their own company.
drop policy read_revocation on public.admin_revocations;
create policy read_revocation on public.admin_revocations for select to diavicin_app using(
 company_id=public.diavicin_company() and (subject_id=nullif(current_setting('app.user_id',true),'')::uuid or exists(
 select 1 from public.memberships m where m.company_id=admin_revocations.company_id
 and m.user_id=nullif(current_setting('app.user_id',true),'')::uuid and m.role='admin')));
drop policy approved_revocation on public.admin_revocations;
create policy approved_revocation on public.admin_revocations for insert to diavicin_app with check(
 company_id=public.diavicin_company() and exists(
 select 1 from public.business_events e join public.memberships m
 on m.company_id=e.company_id and m.user_id=admin_revocations.subject_id
 where e.company_id=admin_revocations.company_id and e.kind='revoke' and e.domain='admin'
 and e.code=admin_revocations.subject_id::text and e.data->>'subject'=e.code
 and e.actor_id=nullif(current_setting('app.user_id',true),'')::uuid and e.phase='approved'
 and e.version=admin_revocations.decision_version and e.data->>'role'=m.role));
create function public.guard_admin_revocation() returns trigger language plpgsql set search_path=pg_catalog as $$
declare e public.business_events%rowtype;
begin
 perform pg_advisory_xact_lock(hashtextextended(new.company_id::text||'|admin',0));
 select * into e from public.business_events where company_id=new.company_id and domain='admin' and kind='revoke' and code=new.subject_id::text and phase='approved' and version=new.decision_version;
 if not found or new.subject_id in(e.author_id,e.actor_id) or
   (select count(*) from public.memberships where company_id=new.company_id and role='admin' and user_id in(e.author_id,e.actor_id))<>2 or
   exists(select 1 from public.admin_revocations where company_id=new.company_id and subject_id in(e.author_id,e.actor_id))
 then raise exception 'revocation_admin_non_autorisee' using errcode='42501'; end if;
 if e.data->>'role'='admin' and
   (select count(*) from public.memberships m where company_id=new.company_id and role='admin' and user_id<>new.subject_id and
    not exists(select 1 from public.admin_revocations r where r.company_id=m.company_id and r.subject_id=m.user_id))<2
 then raise exception 'deux_administrateurs_requis' using errcode='42501'; end if;
 return new;
end $$;
create trigger guard_admin_revocation before insert on public.admin_revocations for each row execute function public.guard_admin_revocation();
commit;
