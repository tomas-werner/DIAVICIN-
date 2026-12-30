// DIAVICIN lot 234 — clés badges accès résidence anti-double, production NO-GO.
(function(){
const ROWS=[
 {element:"Support",regle:"Clé ou badge rattaché à la résidence, au lot et à la zone",garde:"Identifiant unique et type requis",preuve:"Inventaire des accès"},
 {element:"Détenteur",regle:"Un seul détenteur actif par support",garde:"Double détention refusée",preuve:"Registre de remise"},
 {element:"Remise",regle:"Remise tracée avec date, motif et accusé préparé",garde:"Aucune activation automatique",preuve:"Accusé de remise"},
 {element:"Révocation",regle:"Révocation préparée avec motif et date d'effet saisie",garde:"Aucune désactivation ni ouverture automatique",preuve:"Journal de révocation"},
 {element:"Validation",regle:"Approbateur distinct du préparateur",garde:"Aucune écriture automatique",preuve:"Journal de validation"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
function assess(s){s=s||{};const reasons=[];
 if(!txt(s.supportId)||!["cle","badge"].includes(s.type)||!txt(s.residence)||!txt(s.zone))reasons.push("support, type, résidence et zone requis");
 const active=Array.isArray(s.activeHolders)?s.activeHolders:[];
 if(active.length>1)reasons.push("double détention refusée");
 if(active.length===1&&txt(s.holder)&&active[0]!==s.holder)reasons.push("support déjà détenu");
 if(!txt(s.holder)||!txt(s.handoverDate)||!txt(s.reason))reasons.push("détenteur, date et motif requis");
 if(s.action==="revocation"&&(!txt(s.revocationReason)||!txt(s.effectiveDate)))reasons.push("motif et date d'effet de révocation requis");
 if(!["attribution","revocation"].includes(s.action))reasons.push("action attribution ou révocation requise");
 if(!txt(s.preparer)||!txt(s.approver)||s.preparer===s.approver)reasons.push("approbateur distinct requis");
 return{readyForReview:reasons.length===0,reasons,activationsDone:0,deactivationsDone:0,openingsDone:0,writePerformed:false,mention:"Préparation seulement, aucune activation, désactivation, ouverture ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Clés et badges avec inventaire anti-double, remise et révocation tracées, approbation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_ACCESSKEYSCDC=api;if(typeof module!=="undefined")module.exports=api;
})();
