// DIAVICIN lot 226 — audit modèle, passation et preuves, patterns réécrits, production NO-GO.
(function(){
const ROWS=[
 {element:"Inventaire",regle:"Sources, hypothèses, formules et contrôles versionnés",garde:"Élément non tracé = écart ouvert",preuve:"Registre du modèle"},
 {element:"Contrôles",regle:"Équilibres, doublons, plugs et sensibilités revus indépendamment",garde:"Bilan équilibré insuffisant seul",preuve:"Journal de contrôles"},
 {element:"Écarts",regle:"Critiques, majeurs et mineurs avec propriétaire et échéance",garde:"Écart critique bloquant avant décision",preuve:"File d'exceptions"},
 {element:"Passation",regle:"Version, limites, mode d'emploi et points non résolus",garde:"Aucune signature ni preuve inventée",preuve:"Dossier de passation"},
 {element:"Archivage",regle:"Empreintes, pièces GED et historique des versions",garde:"Aucun secret dans le dossier",preuve:"Chaîne de conservation"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const count=v=>Number.isInteger(v)&&v>=0;
function assess(s){s=s||{};const reasons=[];
 if(![s.sources,s.assumptions,s.formulas,s.controls,s.openCritical,s.openMajor].every(count))reasons.push("compteurs sources/hypothèses/formules/contrôles/écarts requis");
 if(count(s.sources)&&s.sources===0)reasons.push("sources absentes");
 if(count(s.assumptions)&&s.assumptions===0)reasons.push("hypothèses absentes");
 if(count(s.formulas)&&s.formulas===0)reasons.push("formules absentes");
 if(count(s.controls)&&s.controls===0)reasons.push("contrôles absents");
 if(count(s.openCritical)&&s.openCritical>0)reasons.push("écarts critiques ouverts bloquants");
 if(!txt(s.version)||!txt(s.limits)||!txt(s.owner)||!txt(s.reviewer)||s.owner===s.reviewer)reasons.push("version, limites et relecteur distinct requis");
 return{readyForReview:reasons.length===0,reasons,signed:0,decided:0,writePerformed:false,mention:"Dossier prêt à revue seulement, aucune signature, décision ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Audit modèle et passation avec écarts bloquants, relecture distincte et preuves tracées, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_FINMODELAUDIT=api;if(typeof module!=="undefined")module.exports=api;
})();
