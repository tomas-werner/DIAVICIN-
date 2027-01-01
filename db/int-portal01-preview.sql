-- Portails : dossier distinct et sujet obligatoire, aucune lecture du CRUD Business.
begin;
create table public.portal_dossiers(
 company_id uuid not null,id uuid not null,subject_id uuid not null,kind text not null check(kind in ('buyer','tenant','coowner','supplier')),
 external_ref text not null check(external_ref ~ '^FICTIF-[A-Z0-9-]{1,40}$'),
 status text not null check(status in ('En préparation','En cours','Clôturé')),
 active boolean not null default false,primary key(company_id,id),unique(company_id,id,subject_id),
 foreign key(company_id,subject_id) references public.memberships(company_id,user_id)
);
create table public.portal_requests(
 company_id uuid not null,id uuid not null,dossier_id uuid not null,subject_id uuid not null,
 category text not null check(category in ('information','document','rectification','assistance')),
 created_at timestamptz not null default now(),primary key(company_id,id),foreign key(company_id,dossier_id,subject_id) references public.portal_dossiers(company_id,id,subject_id)
);
create table public.portal_consents(
 company_id uuid not null,id uuid not null,dossier_id uuid not null,subject_id uuid not null,
 purpose text not null check(purpose in ('suivi_demande','notifications_internes')),
 choice boolean not null,created_at timestamptz not null default now(),primary key(company_id,id),
 foreign key(company_id,dossier_id,subject_id) references public.portal_dossiers(company_id,id,subject_id)
);
alter table public.portal_dossiers enable row level security;
alter table public.portal_dossiers force row level security;
alter table public.portal_requests enable row level security;
alter table public.portal_requests force row level security;
alter table public.portal_consents enable row level security;
alter table public.portal_consents force row level security;
create policy portal_dossier_self on public.portal_dossiers for select to diavicin_app using(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and active);
create policy portal_request_self on public.portal_requests for all to diavicin_app using(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and exists(select 1 from public.portal_dossiers d where d.company_id=portal_requests.company_id and d.id=portal_requests.dossier_id and d.subject_id=portal_requests.subject_id and d.active)) with check(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and exists(select 1 from public.portal_dossiers d where d.company_id=portal_requests.company_id and d.id=portal_requests.dossier_id and d.subject_id=portal_requests.subject_id and d.active));
create policy portal_consent_self on public.portal_consents for all to diavicin_app using(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and exists(select 1 from public.portal_dossiers d where d.company_id=portal_consents.company_id and d.id=portal_consents.dossier_id and d.subject_id=portal_consents.subject_id and d.active)) with check(company_id=public.diavicin_company() and subject_id=nullif(current_setting('app.user_id',true),'')::uuid and exists(select 1 from public.portal_dossiers d where d.company_id=portal_consents.company_id and d.id=portal_consents.dossier_id and d.subject_id=portal_consents.subject_id and d.active));
revoke all on public.portal_dossiers,public.portal_requests,public.portal_consents from public,diavicin_app;
grant select on public.portal_dossiers,public.portal_requests,public.portal_consents to diavicin_app;
grant insert on public.portal_requests,public.portal_consents to diavicin_app;
commit;
