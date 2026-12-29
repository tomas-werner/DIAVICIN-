// DIAVICIN lot 115 — preuves PR/UAT/SEC/NFR et portes production (CDC).
(function(){
const FAMILIES={
 PR:{name:"Production readiness",preuves:["déploiement READY/SSO","sauvegarde restaurée prouvée","rollback testé","supervision/alertes reçues"]},
 UAT:{name:"Recette utilisateur",preuves:["recette mobile signée par fiche écran","parcours rôles viewer/editor/reviewer/admin","données réelles importées par Yassine"]},
 SEC:{name:"Sécurité",preuves:["RLS tenant A/B prouvé serveur","MFA admin téléphone enrôlé","scan secrets 0","RBAC+ABAC enforcement serveur"]},
 NFR:{name:"Non-fonctionnel",preuves:["performance mesurée","accessibilité WCAG vérifiée","disponibilité/quotas FREE documentés","journal d'audit serveur"]}};
const GATES=["github-prive","neon-database-url","admin-session-mfa","cloudinary","recette-mobile","donnees-reelles-par-yassine"];
function build(openGates){openGates=openGates||GATES;const fam=Object.keys(FAMILIES);
 const preuves=fam.reduce((n,f)=>n+FAMILIES[f].preuves.length,0);
 return{familles:fam.length,preuves:preuves,portes:GATES.length,portesOuvertes:openGates.length,
  productionAuthorized:openGates.length===0,auto:0,
  mention:"Preuves PR/UAT/SEC/NFR listées, aucune preuve serveur inventée : production_authorized reste false tant qu'une porte P0 est ouverte ("+openGates.join(", ")+"). NO-GO."};}
const api={FAMILIES,GATES,build};
if(typeof window!=="undefined")window.DIAVICIN_EVIDENCEGATES=api;if(typeof module!=="undefined")module.exports=api;})();
