// DIAVICIN lot 143 — matrice CDC conventionné ↔ brainstorm conservé.
(function(){
const ROWS=[
["CDC","Hiérarchie V4 > CDC KPI > recherche > historique","TEST-LOCAL","docs/SYNTHESE-PDF.md + audit","Arbitrages métier restants"],
["CDC","3 produits Business / SaaS Administration / Portails","TEST-LOCAL","lots 105/112 périmètres fail-closed","Comptes/journaux/interfaces distincts serveur"],
["CDC","3 couches socle / immobilier / extensions","TEST-LOCAL","lot 105 reclassification 29/29","Extensions activables serveur"],
["CDC","IMM-01→15 et CORE-01→14","TEST-LOCAL","lots 105-106 codes et navigation","FK/entités serveur"],
["CDC","Navigation 10 entrées","TEST-LOCAL","lot 106 menu regroupé","Recette mobile signée"],
["CDC","Cycles foncier/programme/VEFA/locatif/syndic","TEST-LOCAL","vues métier lots 25-138","Transactions serveur bout en bout"],
["CDC","Fiche commune 9 blocs + statuts financiers","TEST-LOCAL","lot 107 transitions contrôlées","Enforcement serveur/base"],
["CDC","Fiche écran 13 rubriques + gabarits liste/fiche","TEST-LOCAL","lots 108-109","Recette signée par écran"],
["CDC","Entités 13 domaines + modèles SQL 19/162/15 distingués","TEST-LOCAL","lots 110-111/116","Migration Neon prouvée, source de vérité"],
["CDC","RBAC+ABAC, séparation des tâches, RLS","TEST-LOCAL","lot 113 fail-closed local","Enforcement serveur + tenant A/B"],
["CDC","KPI 192/15 domaines, dictionnaire 21 champs","TEST-LOCAL","lots 45/139-142 validés","Sources FK, snapshots, seuils société"],
["CDC","Sécurité multi-tenant, GED/OCR validation humaine","TEST-LOCAL","auth/MFA/OCR/GED locaux","Cloudinary, worker, antivirus, preuves SEC"],
["CDC","Roadmap L0-L8, backlogs, portes production","TEST-LOCAL","lots 115/144-146","Preuves PR/UAT/SEC/NFR réelles"],
["Brainstorm","29 modules / 173 formulaires / 35 postes, ligne grisée","TEST-LOCAL","catalogue + formulaires typés","Recette rôles/mobile"],
["Brainstorm","Tous formulaires DIAVIFIN 115 / 1 645 champs copiés-adaptés","TEST-LOCAL","lots 97-100 sans donnée/secret","CRUD durable, options/FK serveur"],
["Brainstorm","ORO, atelier, matching, closing, import, budget adaptés","TEST-LOCAL","lots 93-96/101-104","Persistance et posting définitif"],
["Brainstorm","Vues préparées validation humaine, zéro automatique","TEST-LOCAL","lots 17-138","Workflows serveur journalisés"],
["Brainstorm","KPI suggérés validés + 192 formulaires/formules/justifications","TEST-LOCAL","lots 139-142","Mesures serveur et alertes"],
["Brainstorm","Français, FREE, sans données, déploiement après modification","TEST-LOCAL","lots 1-142, limite FREE documentée","Fenêtre déploiement 108-146, GitHub privé"]];
function build(){const cdc=ROWS.filter(r=>r[0]==='CDC').length,brain=ROWS.length-cdc;return{total:ROWS.length,cdc,brainstorm:brain,supprimes:0,productionAuthorized:false,rows:ROWS.map(r=>({origine:r[0],element:r[1],maturite:r[2],preuve:r[3],ecart:r[4]})),mention:"CDC conventionné repris et brainstorm conservé intégralement : aucun élément supprimé, maturité TEST-LOCAL seulement, aucun passage par déduction, production NO-GO."}}
const api={ROWS,build};if(typeof window!=="undefined")window.DIAVICIN_CDCBRAIN=api;if(typeof module!=="undefined")module.exports=api;})();
