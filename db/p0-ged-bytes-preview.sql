begin;
-- Reject metadata-only quarantine and forged hash/reference even if SQL bypasses HTTP.
-- The existing row-level scopes also apply to the invoker of this trigger.
create function public.ged_require_private_bytes() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if not exists(select 1 from public.ged_private_files f
    where (f.company_id,f.document_id,f.version,f.sha256)=
          (new.company_id,new.document_id,new.document_version,new.sha256)
      and f.mime='application/pdf'
      and f.bytes=public.private_fixture_pdf(new.ref)
      and encode(sha256(f.bytes),'hex')=new.sha256)
 then raise exception 'quarantaine_octets_non_verifies' using errcode='23514'; end if;
 return new;
end $$;
create trigger ged_require_private_bytes before insert on public.ged_quarantine
for each row execute function public.ged_require_private_bytes();
-- Old approved rows without physical bytes cannot authorize new classification.
alter policy ged_approved on public.ged_review_intents with check(exists(
 select 1 from public.ged_quarantine q join public.ged_private_files f
 on (f.company_id,f.document_id,f.version,f.sha256)=(q.company_id,q.document_id,q.document_version,q.sha256)
 where q.company_id=ged_review_intents.company_id and q.document_id=ged_review_intents.document_id
 and q.document_version=ged_review_intents.document_version and q.phase='approved'
 and f.bytes=public.private_fixture_pdf(q.ref)
 and not exists(select 1 from public.ged_document_versions v where v.company_id=q.company_id
 and v.document_id=q.document_id and v.version>q.document_version)));
commit;
