begin;
create table public.workflow_receipts(
 company_id uuid not null,kind text not null,code text not null,version integer not null,domain text not null default 'workflow' check(domain='workflow'),
 subject_id uuid not null,read_at timestamptz not null default clock_timestamp(),
 primary key(company_id,kind,code,subject_id),
 foreign key(company_id,domain,kind,code,version) references public.business_events(company_id,domain,kind,code,version),
 foreign key(company_id,subject_id) references public.memberships(company_id,user_id),
 check(kind in ('notice_queue','reminder_queue'))
);
alter table public.workflow_receipts enable row level security;
alter table public.workflow_receipts force row level security;
revoke all on public.workflow_receipts from public,diavicin_app;
grant select,insert(company_id,kind,code,version,subject_id) on public.workflow_receipts to diavicin_app;
create policy own_receipt on public.workflow_receipts for all to diavicin_app using(
 company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid)
 with check(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and exists(
  select 1 from public.business_events e where e.company_id=workflow_receipts.company_id and e.domain='workflow' and
  e.kind=workflow_receipts.kind and e.code=workflow_receipts.code and e.version=workflow_receipts.version and e.phase='approved'));
commit;
