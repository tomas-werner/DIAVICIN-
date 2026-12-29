// DIAVICIN lot 114 — recette par fiche écran, signature en plan seulement (CDC).
(function(){
const CRITERIA=["fiche 13 rubriques relue","gabarit liste/fiche vérifié","fiche commune 9 blocs complète","droits par rôle vérifiés","mobile vérifié","accessibilité clavier/lecteur d'écran","cas limites et erreurs vérifiés","signature recette humaine"];
function build(modules){modules=modules||[];let forms=0;for(const m of modules)forms+=(m.forms||[]).length;
 return{modules:modules.length,formulaires:forms,criteres:CRITERIA.length,
  controles:forms*CRITERIA.length,signe:0,auto:0,
  mention:"Recette par fiche écran : "+CRITERIA.length+" critères × "+forms+" formulaires, aucune signature inventée (signé = 0), signature seulement par Yassine après recette mobile réelle. Production NO-GO."};}
function planFor(module,form){return{module:module&&module.name||"nd",formulaire:form&&form.name||form||"nd",
 criteres:CRITERIA.map(c=>({critere:c,statut:"à vérifier"})),signe:false,writePerformed:false};}
const api={CRITERIA,build,planFor};
if(typeof window!=="undefined")window.DIAVICIN_SCREENRECETTE=api;if(typeof module!=="undefined")module.exports=api;})();
