// DIAVICIN lot 150 — dossiers ADR ouvertes préparés, aucune décision inventée.
(function(){
const DECIDEES=[["ADR-001","DIAVICIN distinct, immobilier premier"],["ADR-002","Français, FREE, sans données réelles"],["ADR-003","Validation humaine, zéro automatique"],["ADR-004","KPI validés, formules/justifications, seuils société"]];
const ROWS=[
["ADR-005","Stack cible et continuité DIAVIFIN","Conserver local actuel / basculer serveur par vagues / hybride","Coût FREE, sécurité, migration, compétences, preuves","Audit comparatif + prototype serveur","Yassine"],
["ADR-006","Localisation comptable/fiscale définitive","Paramètres société seuls / référentiel validé expert","CGNC, TVA/IS/IR, paie, déclarations, archivage","Validation expert local datée","Expert + Yassine"],
["ADR-007","Client pilote et périmètre MVP exact","Immobilier bout en bout / socle CORE d'abord / pilote limité","Valeur, risque, recette, données, support","Client pilote et critères signés","Yassine"],
["ADR-008","Source de vérité 19/162/15 + BI","Pilote / normalisé 162 / ORO séparé / BI dérivé","FK, RLS, migration, réversibilité, performance","Matrice tables + dry-run prouvé","Yassine + technique"],
["ADR-009","Intégrations externes","Banque / signature / OCR-GED / GIS / portails par priorité","Coût, secrets, CNDP, disponibilité, preuves","Priorisation + saisies sécurisées","Yassine"]];
function build(){return{decidees:DECIDEES.length,ouvertes:ROWS.length,fermeesIci:0,connecteursActives:0,rows:ROWS.map(r=>({code:r[0],question:r[1],options:r[2],criteres:r[3],preuve:r[4],decideur:r[5],statut:"Ouverte"})),mention:"ADR-001→004 brainstorm/Yassine conservées décidées ; ADR-005→009 préparées en dossiers, toujours ouvertes, aucune décision ni connecteur inventé."}}
const api={DECIDEES,ROWS,build};if(typeof window!=="undefined")window.DIAVICIN_ADRDOSSIERS=api;if(typeof module!=="undefined")module.exports=api;})();
