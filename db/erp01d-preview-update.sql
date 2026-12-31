-- ERP-01D-C, NON EXÉCUTÉ. Après erp01b-preview.sql, exclusivement DB jetable Preview.
begin;
alter table public.audit_events drop constraint if exists audit_events_action_check;
alter table public.audit_events add constraint audit_events_action_check
  check(action~'^record\.(create|update|submit|approve|reject|return|close|cancel)$');
grant update(data,amount_ht,vat_rate,amount_ttc) on public.records to diavicin_app;
-- Garde de défense en profondeur au niveau base : aucun changement de données métier
-- après soumission/validation, par un autre auteur, ou de la référence/course de lot.
create or replace function public.diavicin_guard_record_edit() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
begin
 if new.data is distinct from old.data or new.amount_ht is distinct from old.amount_ht
    or new.vat_rate is distinct from old.vat_rate or new.amount_ttc is distinct from old.amount_ttc then
  if old.status not in ('Brouillon','Rejeté') or new.status is distinct from old.status then
   raise exception 'edition_statut_refusee' using errcode='42501';
  end if;
  if old.created_by is null or old.created_by is distinct from nullif(current_setting('app.user_id',true),'')::uuid then
   raise exception 'editeur_non_createur' using errcode='42501';
  end if;
  if (new.data->>'Référence') is distinct from (old.data->>'Référence') then
   raise exception 'reference_immuable' using errcode='42501';
  end if;
  if new.row_version<>old.row_version+1 then
   raise exception 'version_obsolete' using errcode='40001';
  end if;
  if exists(select 1 from public.record_lot_claims where company_id=old.company_id and record_id=old.id)
   and ((new.data->>'Lot') is distinct from (old.data->>'Lot')
    or (new.data->>'Lot / unité') is distinct from (old.data->>'Lot / unité')
    or (new.data->>'Référence lot') is distinct from (old.data->>'Référence lot')
    or (new.data->>'Titre foncier') is distinct from (old.data->>'Titre foncier')) then
    raise exception 'lot_canonique_immuable' using errcode='42501';
  end if;
 end if;
 return new;
end $$;
drop trigger if exists records_guard_edit on public.records;
create trigger records_guard_edit before update on public.records
 for each row execute function public.diavicin_guard_record_edit();
commit;
