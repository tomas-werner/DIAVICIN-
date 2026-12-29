// DIAVICIN lot 148 — jobs/observabilité CDC préparés, aucun worker activé.
(function(){
const ROWS=[
["OCR documents","En attente → extraction → revue humaine → approuvé/annulé","Retry borné paramétré, dead-letter","Confiance, pages, erreurs, durée","Échec extraction ou revue en retard"],
["Imports CSV/fichiers","Aperçu → plan → revue humaine → commit contrôlé","Idempotence empreinte fichier","Lignes acceptées/rejetées/doublons","Doublon bloquant ou rejet anormal"],
["Documents/GED","Upload préparé → antivirus → classement → version","Retry borné, quarantaine","Empreintes, versions, échecs antivirus","Fichier suspect ou empreinte absente"],
["Notifications","Outbox → validation → envoi manuel/contrôlé","Déduplication, dead-letter","Envois, échecs, consentements","Consentement absent ou échecs répétés"],
["Reporting/BI/KPI","Snapshot → calcul formule → justification","Reprise par période, idempotence","Fraîcheur, nd motivés, durée","Source absente ou fraîcheur dépassée"],
["Synchronisation","Delta → audit → publication atomique","Retry borné, rollback publication","Delta, hash, conflits","Conflit, hash différent ou échec publication"]];
function build(){return{files:ROWS.length,deadLetter:ROWS.filter(r=>r[2].includes('dead-letter')).length,revueHumaine:ROWS.filter(r=>/humaine|validation|contrôlé/.test(r[1])).length,workersActives:0,envoisAutomatiques:0,rows:ROWS.map(r=>({file:r[0],cycle:r[1],reprise:r[2],metriques:r[3],alerte:r[4]})),mention:"Jobs et observabilité préparés : correlation_id sans secret, seuils paramétrés par la société, aucun worker ni envoi automatique activé."}}
const api={ROWS,build};if(typeof window!=="undefined")window.DIAVICIN_JOBSOBS=api;if(typeof module!=="undefined")module.exports=api;})();
