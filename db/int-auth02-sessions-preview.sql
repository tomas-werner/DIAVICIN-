-- Tables indépendantes, aucune donnée réelle. Migration additive.
begin;
create table public.auth_sessions(
 company_id uuid not null,user_id uuid not null,jti uuid not null,
 issued_at timestamptz not null,expires_at timestamptz not null,last_seen timestamptz not null,
 revoked_at timestamptz,
 primary key(company_id,user_id,jti),foreign key(company_id,user_id) references public.memberships(company_id,user_id),
 check(expires_at=issued_at+interval '8 hours'),check(last_seen>=issued_at and last_seen<=expires_at),check(revoked_at is null or revoked_at>=issued_at)
);
create table public.auth_login_controls(
 company_id uuid not null,user_id uuid not null,window_start timestamptz not null,attempts int not null check(attempts between 1 and 8),
 last_totp_step bigint,
 primary key(company_id,user_id),foreign key(company_id,user_id) references public.memberships(company_id,user_id)
);
alter table public.auth_sessions enable row level security;
alter table public.auth_sessions force row level security;
alter table public.auth_login_controls enable row level security;
alter table public.auth_login_controls force row level security;
create policy auth_session_self on public.auth_sessions for all to diavicin_app using(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid) with check(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid);
create policy auth_login_self on public.auth_login_controls for all to diavicin_app using(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid) with check(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid);
create function public.diavicin_session_monotone() returns trigger language plpgsql as $$begin
 if new.last_seen<old.last_seen or (old.revoked_at is not null and new.revoked_at is distinct from old.revoked_at) then raise exception 'session_non_monotone' using errcode='42501'; end if; return new;
end$$;
create trigger auth_session_monotone before update on public.auth_sessions for each row execute function public.diavicin_session_monotone();
revoke all on public.auth_sessions,public.auth_login_controls from public,diavicin_app;
grant select,insert on public.auth_sessions,public.auth_login_controls to diavicin_app;
grant update(last_seen,revoked_at) on public.auth_sessions to diavicin_app;
grant update(window_start,attempts,last_totp_step) on public.auth_login_controls to diavicin_app;
commit;
