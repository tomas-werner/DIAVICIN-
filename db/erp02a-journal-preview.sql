-- ERP-02A : contrat de schéma, NON EXÉCUTÉ. AUCUN droit de posting donné au runtime.
-- Après les migrations Preview et approbation du modèle par expert comptable.
begin;
create table if not exists public.finance_periods(
 company_id uuid not null references public.companies(id), code text not null,
 starts_on date not null, ends_on date not null, status text not null check(status in ('Ouverte','Clôturée')),
 primary key(company_id,code), check(starts_on<=ends_on)
);
create table if not exists public.finance_accounts(
 company_id uuid not null references public.companies(id), code text not null, label text not null,
 active boolean not null default false, postable boolean not null default false, primary key(company_id,code)
);
create table if not exists public.finance_journals(
 company_id uuid not null references public.companies(id), code text not null, label text not null,
 active boolean not null default false, primary key(company_id,code)
);
create table if not exists public.finance_proposals(
 id uuid primary key default gen_random_uuid(), company_id uuid not null,
 source_id uuid not null, source_version integer not null check(source_version>=1),
 source_creator uuid not null, proposer uuid not null,
 period_code text not null,journal_code text not null,entry_date date not null,
 proposal_hash text not null check(proposal_hash~'^[a-f0-9]{64}$'),
 source_key text not null check(source_key~'^[a-f0-9]{64}$'),
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 created_at timestamptz not null default now(), unique(company_id,id),
 foreign key(source_id,company_id) references public.records(id,company_id),
 foreign key(company_id,source_creator) references public.memberships(company_id,user_id),
 foreign key(company_id,proposer) references public.memberships(company_id,user_id),
 foreign key(company_id,period_code) references public.finance_periods(company_id,code),
 foreign key(company_id,journal_code) references public.finance_journals(company_id,code)
);
create table if not exists public.finance_postings(
 id uuid primary key default gen_random_uuid(),company_id uuid not null,
 proposal_id uuid not null,source_id uuid not null,source_version integer not null check(source_version>=1),
 period_code text not null,journal_code text not null,entry_date date not null,
 source_creator uuid not null,proposer uuid not null,approver uuid not null,second_approver uuid,
 source_key text not null check(source_key~'^[a-f0-9]{64}$'),reversal_of uuid,currency text not null check(currency='MAD'),
 line_count integer not null check(line_count between 2 and 500),
 posted_at timestamptz not null default now(),
 unique(company_id,id),unique(company_id,proposal_id),unique(company_id,source_key),
 check(approver<>source_creator and approver<>proposer),
 check(second_approver is null or (second_approver<>approver and second_approver<>source_creator and second_approver<>proposer)),
 foreign key(company_id,proposal_id) references public.finance_proposals(company_id,id),
 foreign key(source_id,company_id) references public.records(id,company_id),
 foreign key(company_id,period_code) references public.finance_periods(company_id,code),
 foreign key(company_id,journal_code) references public.finance_journals(company_id,code),
 foreign key(company_id,source_creator) references public.memberships(company_id,user_id),
 foreign key(company_id,proposer) references public.memberships(company_id,user_id),
 foreign key(company_id,approver) references public.memberships(company_id,user_id),
 foreign key(company_id,second_approver) references public.memberships(company_id,user_id),
 foreign key(company_id,reversal_of) references public.finance_postings(company_id,id),
 check(reversal_of is null or reversal_of<>id)
);
create unique index if not exists finance_one_source on public.finance_postings(company_id,source_id) where reversal_of is null;
create unique index if not exists finance_one_reversal on public.finance_postings(company_id,reversal_of) where reversal_of is not null;
create table if not exists public.finance_lines(
 company_id uuid not null,posting_id uuid not null,line_no integer not null check(line_no>0),
 account_code text not null,debit_cents bigint not null check(debit_cents>=0),credit_cents bigint not null check(credit_cents>=0),
 primary key(company_id,posting_id,line_no),
 check((debit_cents>0 and credit_cents=0) or (credit_cents>0 and debit_cents=0)),
 foreign key(company_id,posting_id) references public.finance_postings(company_id,id),
 foreign key(company_id,account_code) references public.finance_accounts(company_id,code)
);
-- Vérifier sur la base de recette la sérialisation des transitions de période
-- et l'origine de la proposition avant toute activation du futur écrivain dédié.
create or replace function public.diavicin_validate_posting_header() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
declare p public.finance_proposals%rowtype; pe public.finance_periods%rowtype; rec public.records%rowtype; orig public.finance_postings%rowtype;
begin
 select * into p from public.finance_proposals where company_id=new.company_id and id=new.proposal_id for update;
 if not found or p.source_id<>new.source_id or p.source_version<>new.source_version or p.source_creator<>new.source_creator or p.proposer<>new.proposer or p.period_code<>new.period_code or p.journal_code<>new.journal_code or p.entry_date<>new.entry_date or p.source_key<>new.source_key then
  raise exception 'proposition_incoherente' using errcode='23514';
 end if;
 select * into pe from public.finance_periods where company_id=new.company_id and code=new.period_code for update;
 if not found or pe.status<>'Ouverte' or new.entry_date not between pe.starts_on and pe.ends_on then raise exception 'periode_non_ouverte' using errcode='23514'; end if;
 if not exists(select 1 from public.finance_journals where company_id=new.company_id and code=new.journal_code and active) then raise exception 'journal_inactif' using errcode='23514'; end if;
 select * into rec from public.records where company_id=new.company_id and id=new.source_id for share;
 if not found or rec.status<>'Validé' or rec.row_version<>new.source_version or rec.created_by is distinct from new.source_creator then raise exception 'source_non_validee' using errcode='23514'; end if;
 if new.reversal_of is not null then
  select * into orig from public.finance_postings where company_id=new.company_id and id=new.reversal_of for share;
  if not found or orig.source_id<>new.source_id or orig.reversal_of is not null or orig.line_count<>new.line_count then raise exception 'contrepassation_non_autorisee' using errcode='23514'; end if;
 end if;
 return new;
end $$;
drop trigger if exists finance_posting_guard on public.finance_postings;
create trigger finance_posting_guard before insert on public.finance_postings for each row execute function public.diavicin_validate_posting_header();
create or replace function public.diavicin_validate_posting_line() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
declare p public.finance_postings%rowtype; o public.finance_lines%rowtype;
begin
 select * into p from public.finance_postings where company_id=new.company_id and id=new.posting_id;
 if not found or new.line_no>p.line_count then raise exception 'ligne_hors_ecriture' using errcode='23514'; end if;
 if not exists(select 1 from public.finance_accounts where company_id=new.company_id and code=new.account_code and active and postable) then raise exception 'compte_non_autorise' using errcode='23514'; end if;
 if p.reversal_of is not null then
  select * into o from public.finance_lines where company_id=new.company_id and posting_id=p.reversal_of and line_no=new.line_no;
  if not found or o.account_code<>new.account_code or o.debit_cents<>new.credit_cents or o.credit_cents<>new.debit_cents then raise exception 'contrepassation_montants_invalides' using errcode='23514'; end if;
 end if;
 return new;
end $$;
drop trigger if exists finance_line_guard on public.finance_lines;
create trigger finance_line_guard before insert on public.finance_lines for each row execute function public.diavicin_validate_posting_line();
-- Contrôle différé de l'équilibre complet au COMMIT : jamais une écriture sans lignes.
create or replace function public.diavicin_assert_ledger_balance() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
declare cid uuid; pid uuid; n bigint; expected integer; d numeric; c numeric;
begin
 cid:=new.company_id;
 if tg_table_name='finance_postings' then pid:=new.id; else pid:=new.posting_id; end if;
 select count(*),coalesce(sum(debit_cents),0),coalesce(sum(credit_cents),0) into n,d,c
 from public.finance_lines where company_id=cid and posting_id=pid;
 select line_count into expected from public.finance_postings where company_id=cid and id=pid;
 if expected is null or n<>expected or n<2 or d<=0 or d<>c then raise exception 'journal_desequilibre' using errcode='23514'; end if;
 return null;
end $$;
drop trigger if exists finance_balance_header on public.finance_postings;
create constraint trigger finance_balance_header after insert on public.finance_postings
 deferrable initially deferred for each row execute function public.diavicin_assert_ledger_balance();
drop trigger if exists finance_balance_lines on public.finance_lines;
create constraint trigger finance_balance_lines after insert on public.finance_lines
 deferrable initially deferred for each row execute function public.diavicin_assert_ledger_balance();
create or replace function public.diavicin_ledger_immutable() returns trigger
language plpgsql as $$begin raise exception 'journal_immutable_contrepassation_requise' using errcode='42501';end$$;
drop trigger if exists finance_postings_immutable on public.finance_postings;
create trigger finance_postings_immutable before update or delete on public.finance_postings for each row execute function public.diavicin_ledger_immutable();
drop trigger if exists finance_lines_immutable on public.finance_lines;
create trigger finance_lines_immutable before update or delete on public.finance_lines for each row execute function public.diavicin_ledger_immutable();
do $$ declare t text; begin
 foreach t in array array['finance_periods','finance_accounts','finance_journals','finance_proposals','finance_postings','finance_lines'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('alter table public.%I force row level security',t);
  execute format('drop policy if exists finance_tenant on public.%I',t);
  execute format('create policy finance_tenant on public.%I using (company_id=public.diavicin_company()) with check(company_id=public.diavicin_company())',t);
  execute format('revoke all on public.%I from public,diavicin_app',t);
 end loop;
end $$;
-- Même la lecture financière spécialisée reste interdite à diavicin_app jusqu'à RLS/roles/recette.
-- Restant : preuve effective des contraintes et verrous SQL, route approbation
-- humaine et journal/audit transactionnels, droits d'écriture stricts,
-- numéro de journal, mappings et preuve SQL; aucune activation avec ce fichier.
commit;
