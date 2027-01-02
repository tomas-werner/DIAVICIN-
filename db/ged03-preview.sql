begin;
create table public.ged_quarantine(
 company_id uuid not null, document_id uuid not null, document_version int not null,
 sha256 text not null, author_id uuid not null,actor_id uuid not null,
 ref text not null check(ref ~ '^FICTIF-[A-Z0-9-]{1,30}$'),
 ocr text not null check(ocr ~ '^FICTIF-[A-Z0-9-]{1,30}$'),
 step int not null,phase text not null, recorded_at timestamptz not null default clock_timestamp(),
 primary key(company_id,document_id,document_version,step),
 foreign key(company_id,document_id,document_version,sha256) references public.ged_document_versions(company_id,document_id,version,sha256),
 foreign key(company_id,document_id,document_version,actor_id) references public.ged_review_scopes(company_id,document_id,document_version,subject_id),
 check((step=1 and phase='pending' and author_id=actor_id) or
       (step=2 and phase in ('approved','rejected') and actor_id<>author_id)),
 check(phase<>'approved' or ref=ocr)
);
alter table public.ged_quarantine enable row level security;
alter table public.ged_quarantine force row level security;
revoke all on public.ged_quarantine from public,diavicin_app;
grant select,insert(company_id,document_id,document_version,sha256,author_id,actor_id,ref,ocr,step,phase)
 on public.ged_quarantine to diavicin_app;
create policy ged_scope on public.ged_quarantine to diavicin_app using(company_id=public.diavicin_company() and
 exists(select 1 from public.ged_review_scopes s where s.company_id=ged_quarantine.company_id
 and s.document_id=ged_quarantine.document_id and s.document_version=ged_quarantine.document_version
 and s.subject_id=nullif(current_setting('app.user_id',true),'')::uuid and s.active));
create policy ged_actor on public.ged_quarantine as restrictive for insert to diavicin_app
 with check(actor_id=nullif(current_setting('app.user_id',true),'')::uuid);
create function public.ged_check_decision() returns trigger language plpgsql set search_path=pg_catalog as $$
begin
 if new.step=2 and not exists(select 1 from public.ged_quarantine q where
  (q.company_id,q.document_id,q.document_version,q.author_id,q.sha256,q.ref,q.ocr,q.step)=
  (new.company_id,new.document_id,new.document_version,new.author_id,new.sha256,new.ref,new.ocr,1))
 then raise exception 'quarantaine_absente' using errcode='23514'; end if;
 return new;
end $$;
create trigger ged_decision before insert on public.ged_quarantine for each row execute function public.ged_check_decision();
create policy ged_approved on public.ged_review_intents as restrictive for insert to diavicin_app
 with check(exists(select 1 from public.ged_quarantine q where q.company_id=ged_review_intents.company_id
  and q.document_id=ged_review_intents.document_id and q.document_version=ged_review_intents.document_version
  and q.phase='approved' and not exists(select 1 from public.ged_document_versions v where
   v.company_id=q.company_id and v.document_id=q.document_id and v.version>q.document_version)));
commit;
