// DIAVICIN lot 230 — parkings box caves accessoires anti-double, production NO-GO.
(function(){
const ROWS=[
 {element:"Accessoire",regle:"Parking, box ou cave rattaché au programme et au lot",garde:"Identifiant unique et type requis",preuve:"Stock accessoires"},
 {element:"Attribution",regle:"Un seul acquéreur ou locataire actif par accessoire",garde:"Double attribution refusée",preuve:"Registre d'attribution"},
 {element:"Prix",regle:"Prix et paiements en centimes exacts, reste calculé",garde:"Aucun prix inventé",preuve:"Dossier accessoire"},
 {element:"Acte",regle:"Acte, mandat ou bail lié au dossier",garde:"Aucune vente ni location automatique",preuve:"Pièce GED"},
 {element:"Validation",regle:"Approbateur distinct du préparateur",garde:"Aucun encaissement ni écriture automatique",preuve:"Journal de validation"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const cents=v=>Number.isInteger(v)&&v>=0;
function assess(s){s=s||{};const reasons=[];
 if(!txt(s.accessoryId)||!["parking","box","cave"].includes(s.type)||!txt(s.program))reasons.push("accessoire, type et programme requis");
 const active=Array.isArray(s.activeAssignments)?s.activeAssignments:[];
 if(active.length>1)reasons.push("double attribution refusée");
 if(active.length===1&&txt(s.assignee)&&active[0]!==s.assignee)reasons.push("accessoire déjà attribué");
 if(!cents(s.priceCents)||!cents(s.paidCents)||s.paidCents>s.priceCents)reasons.push("prix et paiements en centimes incohérents");
 const remaining=cents(s.priceCents)&&cents(s.paidCents)?s.priceCents-s.paidCents:null;
 if(!txt(s.assignee))reasons.push("attributaire requis");
 if(!txt(s.documentRef))reasons.push("acte, mandat ou bail lié requis");
 if(!txt(s.preparer)||!txt(s.approver)||s.preparer===s.approver)reasons.push("approbateur distinct requis");
 return{readyForAssignment:reasons.length===0,reasons,remainingCents:remaining,salesDone:0,leasesDone:0,paymentsTaken:0,writePerformed:false,mention:"Préparation seulement, aucune vente, location, encaissement ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Parkings, box et caves avec attribution anti-double, prix en centimes et approbation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_ACCESSORIESCDC=api;if(typeof module!=="undefined")module.exports=api;
})();
