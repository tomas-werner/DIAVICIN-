// DIAVICIN lot 231 — visites de commercialisation anti-double, production NO-GO.
(function(){
const ROWS=[
 {element:"Rendez-vous",regle:"Prospect, lot et programme rattachés au créneau",garde:"Identifiants et horaire requis",preuve:"Agenda commercial"},
 {element:"Anti-double",regle:"Un commercial et un lot par créneau actif",garde:"Conflit de créneau refusé",preuve:"Registre des visites"},
 {element:"Consentement",regle:"Consentement de contact tracé avant confirmation préparée",garde:"Aucune confirmation ni relance automatique",preuve:"Preuve de consentement"},
 {element:"Compte rendu",regle:"Résultat, objections et suite proposée saisis",garde:"Aucune réservation automatique",preuve:"Fiche visite"},
 {element:"Validation",regle:"Validateur distinct du commercial",garde:"Aucune écriture automatique",preuve:"Journal de validation"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
function assess(s){s=s||{};const reasons=[];
 if(!txt(s.prospect)||!txt(s.lot)||!txt(s.program)||!txt(s.slot)||!txt(s.salesperson))reasons.push("prospect, lot, programme, créneau et commercial requis");
 const active=Array.isArray(s.activeVisits)?s.activeVisits:[];
 if(active.some(v=>v&&v.slot===s.slot&&(v.salesperson===s.salesperson||v.lot===s.lot)))reasons.push("conflit de créneau refusé");
 if(s.consent!==true)reasons.push("consentement de contact requis");
 if(!txt(s.report)||!txt(s.nextStep))reasons.push("compte rendu et suite proposée requis");
 if(!txt(s.validator)||s.validator===s.salesperson)reasons.push("validateur distinct requis");
 return{readyForVisit:reasons.length===0,reasons,confirmationsSent:0,remindersSent:0,reservationsDone:0,writePerformed:false,mention:"Préparation seulement, aucune confirmation, relance, réservation ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Visites de commercialisation avec créneau anti-double, consentement tracé et validation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_VISITSCDC=api;if(typeof module!=="undefined")module.exports=api;
})();
