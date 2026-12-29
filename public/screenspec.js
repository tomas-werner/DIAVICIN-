// DIAVICIN lot 108 — fiche de spécification écran 13 rubriques (CDC §5.4), générée par formulaire.
(function(){
const RUBRICS=["Identification","Objectif","Profils","Navigation","Champs","Actions","Règles métier","Documents","Données","Automatisations","Erreurs","Tests","Preuves"];
function specFor(module,form,structure){
 const c=structure&&structure.classify?structure.classify(module.id):null;
 return{
  "Identification":{code:(c?c.codes.join("/"):"nd")+" · "+module.id,module:module.name,ecran:form,version:"1.0.0",priorite:"à valider par le propriétaire fonctionnel",proprietaire:"à nommer (propriétaire fonctionnel)"},
  "Objectif":"Décision/tâche du formulaire « "+form+" » dans le module "+module.name+" (à confirmer métier).",
  "Profils":"Viewer lecture, Editor brouillons, Reviewer approbation selon délégation, Admin tenant paramétrage ; RBAC+ABAC serveur à prouver.",
  "Navigation":(c?c.nav+" → "+module.name+" → "+form:"nd")+" ; retour liste, recherche globale, palette Ctrl+K.",
  "Champs":"Fiche commune 9 blocs + champs métier typés du module ; requis, formats et validations serveur autorité.",
  "Actions":"Créer, modifier, soumettre, approuver, rejeter, retourner, clôturer, annuler avec motif, exporter CSV ; signature selon acte.",
  "Règles métier":"Transitions autorisées seulement, séparation des tâches, anti-doublon référence, HT/TVA/TTC centimes exacts, règles paramétrées par la société.",
  "Documents":"Pièces jointes GED : type réel, taille, empreinte SHA-256, version, confidentialité, OCR revue humaine.",
  "Données":"Entité locale actuelle ; FK/relations serveur, identifiant stable et RLS tenant à prouver sur Neon.",
  "Automatisations":"Alertes, agenda/relances, notifications en file manuelle ; zéro envoi/écriture automatique.",
  "Erreurs":"Erreurs localisées, doublons bloquants, reprise brouillon local, annulation tracée jamais effacée.",
  "Tests":"Nominal, limites, refus, droits, concurrence, performance, audit — test local présent, recette signée restant.",
  "Preuves":"Maturité TEST-LOCAL ; capture, environnement, version, approbateur et date à collecter avant STAGING-VALIDÉ."};}
function build(entries,modules,structure){const mods=modules||[];
 let screens=0;for(const m of mods)screens+=(m.forms||[]).length;
 const current=mods[0]?specFor(mods[0],(mods[0].forms||[])[0],structure):null;
 return{rubriques:RUBRICS.length,ecrans:screens,modules:mods.length,
  completes:current?Object.keys(current).length:0,auto:0,
  mention:"13 rubriques CDC par écran générées pour les "+screens+" formulaires ; propriétaire fonctionnel, priorité et preuves signées restent à valider humainement, maturité TEST-LOCAL."};}
const api={RUBRICS,specFor,build};
if(typeof window!=="undefined")window.DIAVICIN_SCREENSPEC=api;if(typeof module!=="undefined")module.exports=api;})();
