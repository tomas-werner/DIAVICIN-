// DIAVICIN lot 224 — optimisation BFR immobilier, patterns réécrits, production NO-GO.
(function(){
const ROWS=[
 {element:"Créances VEFA",regle:"Appels échus, encaissés et impayés distingués par dossier",garde:"Aucune relance sans consentement et revue",preuve:"Échéancier VEFA"},
 {element:"Stocks et travaux",regle:"Foncier, travaux en cours et lots achevés en centimes exacts",garde:"Aucune valorisation sans source",preuve:"Inventaire programme"},
 {element:"Fournisseurs",regle:"Dettes, retenues de garantie et avances distinguées",garde:"Aucun report de paiement automatique",preuve:"Balance auxiliaire"},
 {element:"Leviers BFR",regle:"Impact trésorerie, délai, risque et responsable proposés",garde:"Impact résultat distingué de la trésorerie",preuve:"Plan approuvé"},
 {element:"Suivi",regle:"BFR, jours et écarts avec formule et source",garde:"Base absente = nd motivé",preuve:"Snapshot KPI"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const cents=v=>Number.isInteger(v)&&v>=0;
function assess(s){s=s||{};const reasons=[];
 if(![s.receivablesCents,s.inventoryCents,s.payablesCents,s.advancesCents].every(cents))reasons.push("créances, stocks, dettes et avances en centimes requis");
 if(!txt(s.source)||!txt(s.period))reasons.push("source et période requises");
 const lever=s.lever||{};if(!txt(lever.action)||!Number.isInteger(lever.cashImpactCents)||!txt(lever.owner)||!txt(lever.approver)||lever.owner===lever.approver)reasons.push("levier chiffré avec responsable et approbateur distincts requis");
 if(reasons.length)return{ready:false,reasons,actionsExecuted:0,writePerformed:false};
 const workingCapitalCents=s.receivablesCents+s.inventoryCents-s.payablesCents-s.advancesCents;
 const hasBase=Number.isInteger(s.annualRevenueCents)&&s.annualRevenueCents>0;
 return{ready:true,reasons,workingCapitalCents,workingCapitalDays:hasBase?workingCapitalCents*365/s.annualRevenueCents:null,daysReason:hasBase?"BFR × 365 / chiffre d'affaires annuel sourcé":"jours nd : base annuelle absente ou nulle",formula:"créances + stocks - dettes fournisseurs - avances",substitution:s.receivablesCents+" + "+s.inventoryCents+" - "+s.payablesCents+" - "+s.advancesCents,leverCashImpactCents:lever.cashImpactCents,actionsExecuted:0,writePerformed:false,mention:"Levier proposé seulement, aucune relance, aucun paiement et aucune écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"BFR immobilier chiffré avec formule, substitution et leviers proposés sous validation humaine, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_FINWORKINGCAPITAL=api;if(typeof module!=="undefined")module.exports=api;
})();
