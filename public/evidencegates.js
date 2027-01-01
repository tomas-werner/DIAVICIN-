// DIAVICIN lot 115 — preuves PR/UAT/SEC/NFR et portes production (CDC).
(function(){
const FAMILIES={
 PR:{name:"Production readiness",preuves:["déploiement READY/SSO","sauvegarde restaurée prouvée","rollback testé","supervision/alertes reçues"]},
 UAT:{name:"Recette utilisateur",preuves:["recette mobile signée par fiche écran","parcours rôles viewer/editor/reviewer/admin","recette sur données fictives signée par Yassine"]},
 SEC:{name:"Sécurité",preuves:["RLS tenant A/B prouvé serveur","MFA admin téléphone enrôlé","scan secrets 0","RBAC+ABAC enforcement serveur"]},
 NFR:{name:"Non-fonctionnel",preuves:["performance mesurée","accessibilité WCAG vérifiée","disponibilité/quotas FREE documentés","journal d'audit serveur"]}};
// Même ordre/identifiants que api/gates.js (test de non-dérive).
const GATES=Object.freeze(["auth","base","rls","sessions","mfa","anti_double_vente","audit","posting","cloudinary","backup","github","recette","free"]);
function build(){
 const fam=Object.keys(FAMILIES);
 const preuves=fam.reduce((n,f)=>n+FAMILIES[f].preuves.length,0);
 // Aucun appelant local ne peut fermer une porte ou autoriser une mise en service.
 return{familles:fam.length,preuves,portes:GATES.length,portesOuvertes:GATES.length,
  productionAuthorized:false,auto:0,
  mention:"Preuves PR/UAT/SEC/NFR listées, aucune preuve serveur inventée. 13 portes P0 ouvertes ; import réel interdit avant décision humaine explicite. Production NO-GO."};}
const api={FAMILIES,GATES,build};
if(typeof window!=="undefined")window.DIAVICIN_EVIDENCEGATES=api;if(typeof module!=="undefined")module.exports=api;})();
