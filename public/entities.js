// DIAVICIN lot 110 — entités conceptuelles 13 domaines + relations structurantes (CDC §6.4, écart audit 11).
(function(){
const DOMAINS={
"Identité":["tenant","workspace","user","membership","role","permission","session","mfa_credential"],
"Organisation":["company","establishment","fiscal_year","accounting_period","currency","tax_profile"],
"Tiers":["party","person","organization","address","contact","party_role","bank_account"],
"CRM":["lead","opportunity","activity","campaign","consent","assignment"],
"Immobilier":["land_asset","parcel","owner_interest","title_document","feasibility_study","program","building","floor","property_unit","surface"],
"Commercial":["listing","price_list","availability","visit","offer","reservation","sale_contract","contract_version","amendment"],
"VEFA/finance":["payment_schedule","milestone","call_for_funds","payment","payment_allocation","instrument","escrow","refund","reconciliation"],
"Chantier":["work_package","supplier_contract","purchase_order","progress_statement","change_order","task","milestone","risk","handover"],
"Location":["management_mandate","lease","tenant","rent_due","receipt","deposit","charge","owner_statement"],
"Copropriété":["condominium","co_owner","ownership_share","general_meeting","resolution","annual_budget","charge_rule","assessment"],
"SAV":["delivery","inspection","reservation_item","warranty","service_ticket","intervention"],
"Finance":["account","journal","journal_entry","journal_line","invoice","invoice_line","receivable","payable","bank_transaction"],
"Transversal":["document","document_version","workflow_instance","approval","event","audit_log","idempotency_key","notification"]};
const RELATIONS=[
"tenant → sociétés → établissements → utilisateurs/adhésions → rôles/permissions",
"programme → bâtiments → niveaux → lots (+ historique statut, documents)",
"terrain/parcelle → propriétaires/quotes-parts → titres/servitudes → étude → acquisition → programme",
"lot → opportunités/visites/offres → réservation → contrat → échéancier → appels → paiements → allocations → solde",
"programme → budget → lots de travaux → marchés/commandes → réceptions/situations → factures → paiements → coûts analytiques",
"bien → mandat → bail → échéances → quittances → paiements → relevé propriétaire",
"copropriété → lots → tantièmes → budget → règles de répartition → appels → encaissements"];
function build(){const domains=Object.keys(DOMAINS);
 const entities=domains.reduce((n,d)=>n+DOMAINS[d].length,0);
 return{domaines:domains.length,entites:entities,relations:RELATIONS.length,auto:0,
  mention:"13 domaines d'entités conceptuelles CDC et relations structurantes ; un même objet = identifiant stable unique réutilisé partout, pas de double saisie. FK serveur Neon et contraintes tenant A/B restent à prouver."};}
const api={DOMAINS,RELATIONS,build};
if(typeof window!=="undefined")window.DIAVICIN_ENTITIES=api;if(typeof module!=="undefined")module.exports=api;})();
