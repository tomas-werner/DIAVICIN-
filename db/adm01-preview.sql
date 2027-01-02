begin;
create table public.admin_revocations(
 company_id uuid not null,subject_id uuid not null,decision_version int not null check(decision_version>1),
 revoked_at timestamptz not null default clock_timestamp(), primary key(company_id,subject_id),
 foreign key(company_id,subject_id) references public.memberships(company_id,user_id)
);
alter table public.admin_revocations enable row level security;
alter table public.admin_revocations force row level security;
revoke all on public.admin_revocations from public,diavicin_app;
grant select,insert(company_id,subject_id,decision_version) on public.admin_revocations to diavicin_app;
create policy read_revocation on public.admin_revocations for select to diavicin_app using(
 company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid);
create policy approved_revocation on public.admin_revocations for insert to diavicin_app with check(
 company_id=public.diavicin_company() and exists(
  select 1 from public.business_events e join public.memberships m
   on m.company_id=e.company_id and m.user_id=admin_revocations.subject_id
  where e.company_id=admin_revocations.company_id and e.kind='revoke' and e.domain='admin'
   and e.code=admin_revocations.subject_id::text and e.data->>'subject'=e.code
   and e.actor_id=nullif(current_setting('app.user_id',true),'')::uuid and e.phase='approved'
   and e.version=admin_revocations.decision_version and e.data->>'role'=m.role and m.role<>'admin'));
-- Refus à la prochaine requête, y compris pour une session signée avant la décision.
create policy membership_not_revoked on public.app_users as restrictive for select to diavicin_app
 using(not exists(select 1 from public.admin_revocations r where r.company_id=public.diavicin_company() and r.subject_id=app_users.id));
create policy session_not_revoked on public.auth_sessions as restrictive for all to diavicin_app
 using(not exists(select 1 from public.admin_revocations r where r.company_id=auth_sessions.company_id and r.subject_id=auth_sessions.user_id));
commit;
