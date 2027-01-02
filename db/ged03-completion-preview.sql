begin;
create table public.ged_private_files(
 company_id uuid not null,document_id uuid not null,version integer not null,sha256 text not null,
 bytes bytea not null check(octet_length(bytes) between 50 and 2048),
 mime text not null default 'application/pdf' check(mime='application/pdf'),
 primary key(company_id,document_id,version),
 foreign key(company_id,document_id,version,sha256) references public.ged_document_versions(company_id,document_id,version,sha256),
 check(encode(sha256(bytes),'hex')=sha256),check(substring(bytes from 1 for 5)=convert_to('%PDF-','UTF8'))
);
alter table public.ged_private_files enable row level security;
alter table public.ged_private_files force row level security;
revoke all on public.ged_private_files from public,diavicin_app;
grant select on public.ged_private_files to diavicin_app;
create policy private_file_scope on public.ged_private_files for select to diavicin_app using(
 company_id=public.diavicin_company() and exists(select 1 from public.ged_review_scopes s where
 s.company_id=ged_private_files.company_id and s.document_id=ged_private_files.document_id and s.document_version=ged_private_files.version
 and s.subject_id=nullif(current_setting('app.user_id',true),'')::uuid and s.active));
create role diavicin_ged_executor nologin nosuperuser nocreatedb nocreaterole nobypassrls;
-- PostgreSQL 16+ non-superuser migration owner needs temporary SET membership.
grant diavicin_ged_executor to current_user with set true, inherit false;
grant usage,create on schema public to diavicin_ged_executor;
grant select on public.memberships,public.documents,public.ged_document_versions to diavicin_ged_executor;
grant insert on public.documents,public.ged_document_versions,public.ged_review_scopes,public.ged_private_files to diavicin_ged_executor;
create policy private_version_executor on public.ged_document_versions to diavicin_ged_executor using(company_id=public.diavicin_company()) with check(company_id=public.diavicin_company());
create policy private_scope_executor on public.ged_review_scopes for insert to diavicin_ged_executor with check(company_id=public.diavicin_company());
create policy private_file_executor on public.ged_private_files for insert to diavicin_ged_executor with check(company_id=public.diavicin_company());
create function public.private_fixture_pdf(ref text) returns bytea immutable strict language plpgsql set search_path=pg_catalog as $$
declare stream text:='BT /F1 14 Tf 20 60 Td ('||ref||') Tj ET'||chr(10);
 parts text[]; pdf text:='%PDF-1.4'||chr(10); xref text:='xref'||chr(10)||'0 6'||chr(10)||'0000000000 65535 f '||chr(10); i integer;
begin
 if ref !~ '^FICTIF-[A-Z0-9-]{1,30}$' then raise exception 'ref_fictive_requise' using errcode='23514';end if;
 parts:=array['/Type /Catalog /Pages 2 0 R','/Type /Pages /Kids [3 0 R] /Count 1',
 '/Type /Page /Parent 2 0 R /MediaBox [0 0 480 120] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R',
 '/Type /Font /Subtype /Type1 /BaseFont /Helvetica','/Length '||length(stream)||' >>'||chr(10)||'stream'||chr(10)||stream||'endstream'];
 for i in 1..5 loop
  xref:=xref||lpad(length(pdf)::text,10,'0')||' 00000 n '||chr(10);
  pdf:=pdf||i||' 0 obj'||chr(10)||'<< '||parts[i]||case when i=5 then '' else ' >>' end||chr(10)||'endobj'||chr(10);
 end loop;
 return convert_to(pdf||xref||'trailer'||chr(10)||'<< /Size 6 /Root 1 0 R >>'||chr(10)||'startxref'||chr(10)||length(pdf)||chr(10)||'%%EOF'||chr(10),'UTF8');
end $$;
create function public.execute_ged_intake() returns trigger language plpgsql security definer set search_path=pg_catalog set row_security=on as $$
declare cid uuid:=public.diavicin_company(); doc uuid; v integer; ref text; bytes bytea; h text; prior public.ged_document_versions%rowtype;
begin
 if new.domain<>'admin' or new.kind<>'ged_intake' or new.phase<>'approved' then return new;end if;
 if cid is null or cid<>new.company_id or new.actor_id is distinct from nullif(current_setting('app.user_id',true),'')::uuid or
 (select count(*) from public.memberships where company_id=cid and role='admin' and user_id in(new.author_id,new.actor_id))<>2 then
 raise exception 'ged_admin_refuse' using errcode='42501';end if;
 doc:=(new.data->>'document')::uuid;v:=(new.data->>'revision')::int;ref:=new.data->>'ref';
 if doc is null or v is null or v<1 or new.code<>doc::text||'/'||v or ref is null then raise exception 'version_ged_invalide' using errcode='23514';end if;
 bytes:=public.private_fixture_pdf(ref);h:=encode(sha256(bytes),'hex');
 perform pg_advisory_xact_lock(hashtextextended(cid::text||'|ged|'||doc::text,0));
 select * into prior from public.ged_document_versions where company_id=cid and document_id=doc order by version desc limit 1;
 if v<>coalesce(prior.version,0)+1 then raise exception 'version_ged_obsolete' using errcode='23514';end if;
 if v=1 then insert into public.documents(company_id,id,provider) values(cid,doc,'private_fixture');end if;
 if not exists(select 1 from public.documents where company_id=cid and id=doc and provider='private_fixture') then raise exception 'document_prive_refuse' using errcode='23514';end if;
 insert into public.ged_document_versions(company_id,document_id,version,sha256,previous_version,previous_sha256) values(cid,doc,v,h,prior.version,prior.sha256);
 insert into public.ged_review_scopes values(cid,doc,v,new.author_id,true),(cid,doc,v,new.actor_id,true);
 insert into public.ged_private_files(company_id,document_id,version,sha256,bytes) values(cid,doc,v,h,bytes);
 return new;
end $$;
alter function public.execute_ged_intake() owner to diavicin_ged_executor;
revoke create on schema public from diavicin_ged_executor;
revoke set option for diavicin_ged_executor from current_user;
revoke all on function public.execute_ged_intake() from public,diavicin_app;
create trigger execute_ged_intake after insert on public.business_events for each row execute function public.execute_ged_intake();
commit;
