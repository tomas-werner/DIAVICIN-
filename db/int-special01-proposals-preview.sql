-- Registre de propositions métier fictives, séparé du CRUD générique.
begin;
create table public.specialized_proposals(
 company_id uuid not null,id uuid not null,version integer not null check(version>0),previous_version integer,
 kind text not null check(kind in ('settings','establishment','bank','reminder','notification')),
 data jsonb not null check(jsonb_typeof(data)='object' and octet_length(data::text)<=2000),
 status text not null check(status in ('Brouillon','En attente validation','Validé','Rejeté')),
 author_id uuid not null,actor_id uuid not null,created_at timestamptz not null default now(),
 primary key(company_id,id,version),unique(company_id,id,version,kind,author_id),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,actor_id) references public.memberships(company_id,user_id),
 foreign key(company_id,id,previous_version,kind,author_id) references public.specialized_proposals(company_id,id,version,kind,author_id),
 check((version=1 and previous_version is null and status='Brouillon' and actor_id=author_id) or (version>1 and previous_version is not null and previous_version=version-1)),
 check(status not in ('Validé','Rejeté') or actor_id<>author_id)
);
alter table public.specialized_proposals enable row level security;
alter table public.specialized_proposals force row level security;
create policy specialized_proposals_tenant on public.specialized_proposals for all to diavicin_app using(company_id=public.diavicin_company()) with check(company_id=public.diavicin_company() and actor_id=nullif(current_setting('app.user_id',true),'')::uuid);
revoke all on public.specialized_proposals from public,diavicin_app;
grant select,insert on public.specialized_proposals to diavicin_app;
create function public.diavicin_specialized_proposal_immutable() returns trigger language plpgsql as $$begin raise exception 'proposition_immutable' using errcode='42501';end$$;
create trigger specialized_proposal_immutable before update or delete on public.specialized_proposals for each row execute function public.diavicin_specialized_proposal_immutable();
commit;
