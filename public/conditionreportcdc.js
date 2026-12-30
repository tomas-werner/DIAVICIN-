// DIAVICIN lot 232 — état des lieux locatif entrée sortie, production NO-GO.
(function(){
const ROWS=[
 {element:"Dossier",regle:"Bail, lot, type entrée ou sortie et date rattachés",garde:"Identifiants requis",preuve:"État des lieux"},
 {element:"Constat",regle:"Pièces, compteurs et photos versionnées",garde:"Photo ou compteur absent bloquant",preuve:"Pièces GED"},
 {element:"Dégradations",regle:"Chaque dégradation chiffrée en centimes avec justificatif",garde:"Aucun montant inventé",preuve:"Devis ou facture"},
 {element:"Dépôt",regle:"Retenue seulement paramétrée, justifiée et bornée au dépôt",garde:"Aucune retenue ni remboursement automatique",preuve:"Calcul de restitution préparé"},
 {element:"Validation",regle:"Signataires et validateur distincts du préparateur",garde:"Aucune facturation ni écriture automatique",preuve:"Journal de validation"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const cents=v=>Number.isInteger(v)&&v>=0;
function assess(s){s=s||{};const reasons=[];
 if(!txt(s.lease)||!txt(s.lot)||!["entree","sortie"].includes(s.kind)||!txt(s.date))reasons.push("bail, lot, type et date requis");
 if(!Array.isArray(s.rooms)||s.rooms.length===0||!txt(s.metersRef)||!Array.isArray(s.photos)||s.photos.length===0)reasons.push("pièces, compteurs et photos requis");
 const damages=Array.isArray(s.damages)?s.damages:[];
 if(damages.some(d=>!d||!txt(d.label)||!cents(d.amountCents)||!txt(d.evidenceRef)))reasons.push("dégradation chiffrée et justifiée requise");
 const damagesCents=damages.reduce((n,d)=>n+(cents(d&&d.amountCents)?d.amountCents:0),0);
 if(!cents(s.depositCents)||!cents(s.proposedRetentionCents)||s.proposedRetentionCents>s.depositCents||s.proposedRetentionCents>damagesCents)reasons.push("retenue paramétrée incohérente ou supérieure au dépôt/dégradations");
 if(s.retentionRuleConfigured!==true&&s.proposedRetentionCents>0)reasons.push("règle de retenue société paramétrée requise");
 const refund=cents(s.depositCents)&&cents(s.proposedRetentionCents)?s.depositCents-s.proposedRetentionCents:null;
 if(!txt(s.preparer)||!txt(s.validator)||s.preparer===s.validator||!txt(s.tenantSignatory))reasons.push("signataires et validateur distincts requis");
 return{readyForReview:reasons.length===0,reasons,damagesCents,proposedRefundCents:refund,retentionsDone:0,refundsDone:0,invoicesDone:0,writePerformed:false,mention:"Préparation seulement, aucune retenue, facturation, remboursement ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"État des lieux locatif avec compteurs, photos, dégradations justifiées en centimes et validation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_CONDITIONREPORTCDC=api;if(typeof module!=="undefined")module.exports=api;
})();
