-- NON EXÉCUTÉ. Référentiels versionnés, fictifs, sans droit de mutation runtime.
begin;
create table if not exists public.trade_parties(
 company_id uuid not null references public.companies(id), id uuid not null, version integer not null check(version>0),
 code text not null check(length(code) between 1 and 120), label text not null check(length(label) between 1 and 200),
 kind text not null check(kind in ('customer','supplier','both')), active boolean not null default false,
 status text not null check(status in ('Brouillon','Validé','Rejeté')), author_id uuid not null, approver_id uuid,
 primary key(company_id,id,version), unique(company_id,code,version),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,approver_id) references public.memberships(company_id,user_id),
 check(approver_id is null or author_id<>approver_id),check(status<>'Validé' or approver_id is not null)
);
create table if not exists public.trade_items(
 company_id uuid not null references public.companies(id), id uuid not null, version integer not null check(version>0),
 code text not null check(length(code) between 1 and 120), label text not null check(length(label) between 1 and 200),
 unit text not null check(length(unit) between 1 and 120), active boolean not null default false,
 status text not null check(status in ('Brouillon','Validé','Rejeté')), author_id uuid not null, approver_id uuid,
 primary key(company_id,id,version), unique(company_id,code,version),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,approver_id) references public.memberships(company_id,user_id),
 check(approver_id is null or author_id<>approver_id),check(status<>'Validé' or approver_id is not null)
);
create table if not exists public.trade_tariffs(
 company_id uuid not null references public.companies(id), id uuid not null, version integer not null check(version>0),
 party_id uuid not null, party_version integer not null, item_id uuid not null, item_version integer not null,
 direction text not null check(direction in ('sales','purchase')), currency text not null check(currency='MAD'),
 unit_net_cents bigint not null check(unit_net_cents between 0 and 9007199254740991),
 valid_from date not null, valid_to date not null, active boolean not null default false,
 status text not null check(status in ('Brouillon','Validé','Rejeté')), author_id uuid not null, approver_id uuid,
 primary key(company_id,id,version), check(valid_from<=valid_to),
 foreign key(company_id,party_id,party_version) references public.trade_parties(company_id,id,version),
 foreign key(company_id,item_id,item_version) references public.trade_items(company_id,id,version),
 foreign key(company_id,author_id) references public.memberships(company_id,user_id),
 foreign key(company_id,approver_id) references public.memberships(company_id,user_id),
 check(approver_id is null or author_id<>approver_id),check(status<>'Validé' or approver_id is not null)
);
do $$ declare t text; begin
 foreach t in array array['trade_parties','trade_items','trade_tariffs'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('alter table public.%I force row level security',t);
  execute format('drop policy if exists master_tenant on public.%I',t);
  execute format('create policy master_tenant on public.%I using (company_id=public.diavicin_company()) with check(company_id=public.diavicin_company())',t);
  execute format('revoke all on public.%I from public,diavicin_app',t);
 end loop;
end $$;
grant select(company_id,id,version,code,label,kind,active,status) on public.trade_parties to diavicin_app;
grant select(company_id,id,version,code,label,unit,active,status) on public.trade_items to diavicin_app;
grant select(company_id,id,version,party_id,party_version,item_id,item_version,direction,currency,unit_net_cents,valid_from,valid_to,active,status) on public.trade_tariffs to diavicin_app;
-- Aucun auteur/approbateur exposé, aucun INSERT/UPDATE/DELETE.
commit;
