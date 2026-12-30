// DIAVICIN lot 233 — assurances chantier polices attestations, production NO-GO.
(function(){
const ROWS=[
 {element:"Police",regle:"Programme, chantier, assureur et numéro de police rattachés",garde:"Identifiants requis",preuve:"Police versionnée"},
 {element:"Garanties",regle:"Garanties et exclusions saisies depuis la police",garde:"Aucune garantie supposée",preuve:"Conditions particulières"},
 {element:"Période",regle:"Début, fin et attestation en vigueur à la date de revue",garde:"Attestation expirée ou absente bloquante",preuve:"Attestation GED"},
 {element:"Prime",regle:"Prime et paiements en centimes exacts, reste calculé",garde:"Aucun taux ni montant inventé",preuve:"Appel de prime"},
 {element:"Validation",regle:"Validateur distinct du préparateur, réserve critique bloquante",garde:"Aucune souscription, renouvellement ni déclaration automatique",preuve:"Journal de validation"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const cents=v=>Number.isInteger(v)&&v>=0;
const day=v=>txt(v)&&/^\d{4}-\d{2}-\d{2}$/.test(v)?Date.parse(v+"T00:00:00Z"):NaN;
function assess(s){s=s||{};const reasons=[];
 if(!txt(s.program)||!txt(s.site)||!txt(s.insurer)||!txt(s.policyRef))reasons.push("programme, chantier, assureur et police requis");
 if(!Array.isArray(s.coverages)||s.coverages.length===0||s.coverages.some(x=>!txt(x)))reasons.push("garanties saisies requises");
 const start=day(s.startDate),end=day(s.endDate),review=day(s.reviewDate);
 if(!Number.isFinite(start)||!Number.isFinite(end)||!Number.isFinite(review)||end<start)reasons.push("période de police incohérente");
 else if(review<start||review>end)reasons.push("attestation non en vigueur à la date de revue");
 if(!txt(s.certificateRef))reasons.push("attestation versionnée requise");
 if(!cents(s.premiumCents)||!cents(s.paidCents)||s.paidCents>s.premiumCents)reasons.push("prime et paiements en centimes incohérents");
 const remaining=cents(s.premiumCents)&&cents(s.paidCents)?s.premiumCents-s.paidCents:null;
 if(s.criticalReserve===true)reasons.push("réserve critique bloquante");
 if(!txt(s.preparer)||!txt(s.validator)||s.preparer===s.validator)reasons.push("validateur distinct requis");
 return{readyForReview:reasons.length===0,reasons,remainingCents:remaining,subscriptionsDone:0,renewalsDone:0,claimsDeclared:0,writePerformed:false,mention:"Préparation seulement, aucune souscription, renouvellement, déclaration ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Assurances chantier avec police, garanties saisies, attestation en vigueur, prime en centimes et validation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_SITEINSURANCECDC=api;if(typeof module!=="undefined")module.exports=api;
})();
