// DIAVICIN lot 147 — contrats API/OpenAPI CDC préparés, aucun endpoint activé.
(function(){
const ROWS=[
["Business","Référentiels et formulaires métier","GET liste/fiche, POST/PATCH contrôlés","RBAC+ABAC tenant/société","Pagination/filtres/tri bornés, ETag"],
["Business","Workflows et approbations","POST transitions autorisées","Séparation des tâches, motif si rejet/retour","Idempotency-Key, version optimiste"],
["Business","Finance, paiements et posting","POST plan puis validation humaine","Seuils société, période ouverte","Idempotency-Key obligatoire, centimes exacts"],
["Business","Documents, OCR et imports","POST job préparé, GET statut","Consentement, revue humaine OCR","Empreinte SHA-256, aucun commit automatique"],
["SaaS Administration","Tenants, plans, licences, quotas","GET/POST administration éditeur","Admin SaaS sans accès données métier tenants","Journal d'accès exceptionnel"],
["Portails externes","Demandes et dossiers liés","GET dossier lié, POST demande","Compte externe, consentement révocable","Cloisonnement dossier, jeton hash seulement"],
["Transverse","Erreurs, santé et version","GET health/gates sans secret","Aucune donnée métier exposée","Codes documentés non bavards, production_authorized false"]];
function build(){return{groupes:ROWS.length,produits:[...new Set(ROWS.map(r=>r[0]))].length,idempotence:ROWS.filter(r=>r[4].includes('Idempotency')).length,endpointsActives:0,productionAuthorized:false,rows:ROWS.map(r=>({produit:r[0],domaine:r[1],contrat:r[2],permissions:r[3],garanties:r[4]})),mention:"Contrats API/OpenAPI préparés selon CDC et brainstorm conservé ; aucun endpoint serveur activé, exemples sans donnée réelle, validation humaine et production NO-GO."}}
const api={ROWS,build};if(typeof window!=="undefined")window.DIAVICIN_APICONTRACTS=api;if(typeof module!=="undefined")module.exports=api;})();
