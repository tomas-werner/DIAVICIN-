-- NON EXÉCUTÉ sur base distante. Après socle Preview et preuves RLS.
-- Métadonnées agrégées uniquement ; aucune autorisation de lire ou modifier des fichiers.
begin;
alter table public.documents enable row level security;
alter table public.documents force row level security;
grant select(company_id,record_id,ocr_status) on public.documents to diavicin_app;
commit;
