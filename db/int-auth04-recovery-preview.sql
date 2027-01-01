-- INT-AUTH04 : codes de secours MFA a usage unique, compteurs d'identite pseudonymisee et audit sans facteur.
-- Migration additive, Preview uniquement. Ne contient aucune donnee ni aucun secret.
begin;
create table public.auth_recovery_codes(
 company_id uuid not null,user_id uuid not null,code_hash text not null check(code_hash~'^[a-f0-9]{64}$'),
 issued_at timestamptz not null default clock_timestamp(),consumed_at timestamptz,revoked_at timestamptz,
 primary key(company_id,user_id,code_hash),
 foreign key(company_id,user_id) references public.memberships(company_id,user_id) on delete restrict,
 check(consumed_at is null or revoked_at is null),
 check(consumed_at is null or consumed_at>=issued_at),
 check(revoked_at is null or revoked_at>=issued_at)
);
create table public.auth_recovery_attempts(
 identity_hash text primary key check(identity_hash~'^[a-f0-9]{64}$'),
 window_start timestamptz not null,attempts smallint not null check(attempts between 1 and 8)
);
create index auth_recovery_attempts_window_idx on public.auth_recovery_attempts(window_start);
create table public.auth_security_events(
 id bigint generated always as identity primary key,
 company_id uuid not null,user_id uuid not null,
 event_type text not null check(event_type in ('mfa.recovery.codes_issued','mfa.recovery.used','mfa.recovery.denied')),
 occurred_at timestamptz not null default clock_timestamp(),
 foreign key(company_id,user_id) references public.memberships(company_id,user_id) on delete restrict
);
create index auth_security_events_subject_idx on public.auth_security_events(company_id,user_id,occurred_at desc);

alter table public.auth_recovery_codes enable row level security;
alter table public.auth_recovery_codes force row level security;
alter table public.auth_recovery_attempts enable row level security;
alter table public.auth_recovery_attempts force row level security;
alter table public.auth_security_events enable row level security;
alter table public.auth_security_events force row level security;
create policy auth_recovery_codes_self on public.auth_recovery_codes for all to diavicin_app
 using(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid)
 with check(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid);
-- Cette table ne contient qu'une empreinte HMAC, une fenetre et un compteur. Son scope est volontairement global.
create policy auth_recovery_attempts_app on public.auth_recovery_attempts for all to diavicin_app using(true) with check(true);
create policy auth_security_events_self on public.auth_security_events for all to diavicin_app
 using(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid)
 with check(company_id=public.diavicin_company() and user_id=nullif(current_setting('app.user_id',true),'')::uuid);

create function public.diavicin_recovery_code_immutable() returns trigger language plpgsql set search_path=pg_catalog,public as $$
begin
 if tg_op='DELETE' then raise exception 'code_secours_append_only' using errcode='42501'; end if;
 if new.company_id is distinct from old.company_id or new.user_id is distinct from old.user_id or
    new.code_hash is distinct from old.code_hash or new.issued_at is distinct from old.issued_at or
    old.consumed_at is not null or old.revoked_at is not null or
    (new.consumed_at is not null and new.revoked_at is not null) or
    (new.consumed_at is null and new.revoked_at is null) then
   raise exception 'code_secours_non_monotone' using errcode='42501';
 end if;
 return new;
end $$;
create trigger auth_recovery_code_immutable before update or delete on public.auth_recovery_codes
 for each row execute function public.diavicin_recovery_code_immutable();
create function public.diavicin_security_event_immutable() returns trigger language plpgsql set search_path=pg_catalog,public as $$
begin raise exception 'evenement_securite_append_only' using errcode='42501'; end $$;
create trigger auth_security_event_immutable before update or delete on public.auth_security_events
 for each row execute function public.diavicin_security_event_immutable();

revoke all on public.auth_recovery_codes,public.auth_recovery_attempts,public.auth_security_events from public,diavicin_app;
grant select,insert on public.auth_recovery_codes to diavicin_app;
grant update(consumed_at,revoked_at) on public.auth_recovery_codes to diavicin_app;
grant select,insert,delete on public.auth_recovery_attempts to diavicin_app;
grant update(window_start,attempts) on public.auth_recovery_attempts to diavicin_app;
grant insert on public.auth_security_events to diavicin_app;
commit;
