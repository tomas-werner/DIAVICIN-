-- NON EXÉCUTÉ : après ERP-05A, sur base fictive isolée après preuve RLS.
begin;
do $$ declare t text; begin
 foreach t in array array['imm_land','imm_program','imm_building','imm_level','imm_unit'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('alter table public.%I force row level security',t);
  execute format('drop policy if exists imm_read_tenant on public.%I',t);
  execute format('create policy imm_read_tenant on public.%I for select to diavicin_app using (company_id=public.diavicin_company())',t);
 end loop;
end $$;
grant select(company_id,id,record_id,title_ref,version) on public.imm_land to diavicin_app;
grant select(company_id,id,record_id,land_id,code,version) on public.imm_program to diavicin_app;
grant select(company_id,id,record_id,program_id,code,version) on public.imm_building to diavicin_app;
grant select(company_id,id,record_id,building_id,code,version) on public.imm_level to diavicin_app;
grant select(company_id,id,record_id,level_id,code,version,surface_cm2,price_cents,currency,availability) on public.imm_unit to diavicin_app;
-- Aucun accès au journal de transfert ; aucune mutation/réservation ni levée de revendication.
commit;
