// DIAVICIN lot 229 — parties communes entretien gardiennage nettoyage, SLA paramétré société, production NO-GO.
(function(){
const ROWS=[
 {element:"Périmètre",regle:"Résidence et parties communes identifiées par contrat",garde:"Prestataire et période requis",preuve:"Contrat de service"},
 {element:"SLA",regle:"Passages attendus et délais seulement paramétrés par la société",garde:"Aucun seuil inventé",preuve:"Paramètre SLA versionné"},
 {element:"Réalisation",regle:"Passages planifiés et réalisés comptés, taux exact calculé",garde:"Passage manquant signalé, jamais masqué",preuve:"Registre de passages"},
 {element:"Incidents",regle:"Incident ouvert bloquant signalé avec responsable",garde:"Aucune clôture automatique",preuve:"File d'incidents"},
 {element:"Facturation",regle:"Montant en centimes préparé après validation distincte",garde:"Aucun paiement ni renouvellement automatique",preuve:"Facture préparée"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const count=v=>Number.isInteger(v)&&v>=0;
function assess(s){s=s||{};const reasons=[];
 if(!txt(s.residence)||!txt(s.provider)||!txt(s.period))reasons.push("résidence, prestataire et période requis");
 if(!count(s.planned)||s.planned===0||!count(s.done)||s.done>s.planned)reasons.push("passages planifiés/réalisés incohérents");
 const missing=count(s.planned)&&count(s.done)?s.planned-s.done:null;
 const rate=missing!==null&&s.planned>0?Math.round(s.done*10000/s.planned)/100:null;
 const incidents=Array.isArray(s.incidents)?s.incidents:[];
 const blocking=incidents.filter(i=>i&&i.blocking===true&&i.closed!==true).length;
 if(blocking>0)reasons.push("incident bloquant ouvert");
 if(!Number.isInteger(s.amountCents)||s.amountCents<0)reasons.push("montant en centimes requis");
 if(!txt(s.preparer)||!txt(s.validator)||s.preparer===s.validator)reasons.push("validateur distinct requis");
 return{readyForInvoice:reasons.length===0,reasons,missing,completionRatePercent:rate,blockingOpen:blocking,paymentsMade:0,renewalsDone:0,writePerformed:false,mention:"Préparation seulement, aucun paiement, renouvellement ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Entretien, gardiennage et nettoyage des parties communes avec SLA paramétré, passages tracés et validation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_COMMONSERVICES=api;if(typeof module!=="undefined")module.exports=api;
})();
