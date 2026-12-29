// DIAVICIN lot 111 — trois modèles SQL à ne pas confondre (CDC §6.5, écart audit 12).
(function(){
const MODELS=[
{id:"pilote",name:"Pilote (application principale)",tables:19,prefixe:"pilot_",
 objets:["users","sessions","workspaces","memberships","versions","records","record_events","record_checkpoints","read_policies","write_policies","mfa_credentials","team_tasks","team_events","admin_events","login_limits","workflow_policies","vault_documents","vault_events","idempotency_keys"],
 isolation:"workspace_id, rôles distincts par workspace",etat:"rapporté, installation physique non prouvée ici"},
{id:"normalise",name:"Normalisé (kit de recette séparé)",tables:162,schemas:20,colonnes:2507,fk:778,clesUniques:365,vues:28,
 objets:["core","accounting","treasury","operations","planning","tax","documents","imports","reporting","valuation","sector","workflow","risk","legal","strategy","reference","configuration","audit","cloud4","ledger_projection"],
 isolation:"société → exercice → période ; noms SQL qualifiés par schéma",etat:"modèle de référence, migration non prouvée"},
{id:"oro",name:"ORO (migration préparée)",tables:15,
 objets:["oro_projects","oro_lots","oro_buyers","oro_files","oro_vefa_milestones","oro_payments","oro_instruments","oro_deeds","oro_portal_consents","oro_ocr_documents","oro_ocr_pages","oro_ocr_fields","oro_accounting_entries","oro_treasury_movements","oro_reconciliations"],
 isolation:"workspace_id, FK composites intra-tenant, numeric(18,2), RLS activée, FORCE RLS non appliqué",etat:"migration préparée, non appliquée"}];
function build(){return{modeles:MODELS.length,
 tables:MODELS.map(m=>m.tables),auto:0,
 mention:"Trois modèles SQL distincts à ne pas confondre : pilote 19 tables, normalisé 162 tables/20 schémas, ORO 15 tables. Cartographie de correspondance et source de vérité unique restent à établir avant migration Neon prouvée."};}
const api={MODELS,build};
if(typeof window!=="undefined")window.DIAVICIN_SQLMODELS=api;if(typeof module!=="undefined")module.exports=api;})();
