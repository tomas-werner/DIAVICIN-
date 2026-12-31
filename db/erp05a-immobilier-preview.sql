-- NON EXÉCUTÉ. Préparation isolée après ERP-01B/01D. Pas d'accès runtime.
-- Graphe canonique tenant, rattaché à des fiches existantes ; les tables restent fermées.
begin;
create table if not exists public.imm_land(
 company_id uuid not null references public.companies(id) on delete restrict,
 id uuid not null, record_id uuid not null, title_ref text not null check(btrim(title_ref)<>''), title_key text not null check(btrim(title_key)<>''),
 version integer not null check(version>0), primary key(company_id,id),
 unique(company_id,title_key),unique(company_id,record_id),
 foreign key(record_id,company_id) references public.records(id,company_id) on delete restrict
);
create table if not exists public.imm_program(
 company_id uuid not null, id uuid not null, land_id uuid not null, record_id uuid not null,
 code text not null check(btrim(code)<>''), code_key text not null check(btrim(code_key)<>''),version integer not null check(version>0),
 primary key(company_id,id), unique(company_id,land_id,code_key),unique(company_id,record_id),
 foreign key(company_id,land_id) references public.imm_land(company_id,id) on delete restrict,
 foreign key(record_id,company_id) references public.records(id,company_id) on delete restrict
);
create table if not exists public.imm_building(
 company_id uuid not null, id uuid not null, program_id uuid not null, record_id uuid not null,
 code text not null check(btrim(code)<>''), code_key text not null check(btrim(code_key)<>''), version integer not null check(version>0),
 primary key(company_id,id),unique(company_id,program_id,code_key),unique(company_id,record_id),
 foreign key(company_id,program_id) references public.imm_program(company_id,id) on delete restrict,
 foreign key(record_id,company_id) references public.records(id,company_id) on delete restrict
);
create table if not exists public.imm_level(
 company_id uuid not null, id uuid not null, building_id uuid not null, record_id uuid not null,
 code text not null check(btrim(code)<>''), code_key text not null check(btrim(code_key)<>''), version integer not null check(version>0),
 primary key(company_id,id),unique(company_id,building_id,code_key),unique(company_id,record_id),
 foreign key(company_id,building_id) references public.imm_building(company_id,id) on delete restrict,
 foreign key(record_id,company_id) references public.records(id,company_id) on delete restrict
);
create table if not exists public.imm_unit(
 company_id uuid not null,id uuid not null,level_id uuid not null,record_id uuid not null,
 code text not null check(btrim(code)<>''),code_key text not null check(btrim(code_key)<>''),version integer not null check(version>0),
 surface_cm2 bigint not null check(surface_cm2>0),price_cents bigint not null check(price_cents>=0),currency text not null check(currency='MAD'),
 availability text not null check(availability in ('draft','available','reserved','vefa','sold','unavailable')),
 primary key(company_id,id),unique(company_id,level_id,code_key),unique(company_id,record_id),
 foreign key(company_id,level_id) references public.imm_level(company_id,id) on delete restrict,
 foreign key(record_id,company_id) references public.records(id,company_id) on delete restrict
);
alter table public.record_lot_claims add column if not exists row_version integer not null default 1 check(row_version>0);
create table if not exists public.imm_claim_transfer_events(
 company_id uuid not null,id uuid not null,unit_id uuid not null,lot_record_id uuid not null,
 old_record_id uuid not null,new_record_id uuid not null,old_claim_version integer not null check(old_claim_version>0),
 old_record_version integer not null check(old_record_version>0),new_record_version integer not null check(new_record_version>0),
 unit_version integer not null check(unit_version>0),policy_version integer not null check(policy_version>0),
 proof_record_id uuid not null,proof_version integer not null check(proof_version>0),
 actor_id uuid not null,created_at timestamptz not null default now(),primary key(company_id,id),
 unique(company_id,old_record_id),unique(company_id,new_record_id),unique(company_id,lot_record_id,old_claim_version),check(old_record_id<>new_record_id),
 foreign key(company_id,unit_id) references public.imm_unit(company_id,id) on delete restrict,
 foreign key(lot_record_id,company_id) references public.records(id,company_id) on delete restrict,
 foreign key(old_record_id,company_id) references public.records(id,company_id) on delete restrict,
 foreign key(new_record_id,company_id) references public.records(id,company_id) on delete restrict,
 foreign key(proof_record_id,company_id) references public.records(id,company_id) on delete restrict,
 foreign key(company_id,actor_id) references public.memberships(company_id,user_id) on delete restrict
);
do $$
declare t text;
begin
 foreach t in array array['imm_land','imm_program','imm_building','imm_level','imm_unit','imm_claim_transfer_events'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('alter table public.%I force row level security',t);
  execute format('revoke all on public.%I from public,diavicin_app',t);
 end loop;
end $$;
commit;
-- Aucune policy/grant runtime ici, aucune procédure d'écriture activée.
-- Avant intégration : unicité canonique des clés, intégrité type de fiche/parent/lot,
-- liaison preuve et politique, audit append-only, RLS/grants réels et recette concurrente.
