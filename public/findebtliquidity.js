// DIAVICIN lot 223 — dette, covenants et liquidité, patterns réécrits, production NO-GO.
(function(){
const ROWS=[
 {element:"Échéancier dette",regle:"Capital, intérêts et échéances saisis en centimes exacts",garde:"Aucun taux ni calendrier inventé",preuve:"Contrat bancaire"},
 {element:"Covenants",regle:"Seuil, sens et période seulement paramétrés par contrat",garde:"Seuil absent = non résolu bloquant",preuve:"Clause sourcée"},
 {element:"Liquidité",regle:"Trésorerie disponible hors séquestre et fonds affectés",garde:"Séquestre VEFA jamais compté disponible",preuve:"Relevés rapprochés"},
 {element:"Marge de sécurité",regle:"Couverture du service de dette et écart au covenant",garde:"Aucun tirage ni remboursement automatique",preuve:"Tableau de justification"},
 {element:"Revue",regle:"Préparateur et approbateur distincts, limites explicites",garde:"Aucune décision bancaire automatique",preuve:"Porte usage décisionnel"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const cents=v=>Number.isInteger(v)&&v>=0;
function assess(s){s=s||{};const reasons=[];
 if(![s.cashCents,s.escrowCents,s.debtServiceCents].every(cents))reasons.push("trésorerie, séquestre et service de dette en centimes requis");
 if(cents(s.cashCents)&&cents(s.escrowCents)&&s.escrowCents>s.cashCents)reasons.push("séquestre supérieur à la trésorerie déclarée");
 const c=s.covenant||{};if(!Number.isFinite(c.actual)||!Number.isFinite(c.threshold)||!["min","max"].includes(c.direction)||!txt(c.source)||!txt(c.period))reasons.push("covenant paramétré et sourcé requis");
 if(!txt(s.preparer)||!txt(s.approver)||s.preparer===s.approver)reasons.push("approbation distincte requise");
 if(reasons.length)return{ready:false,reasons,decided:0,writePerformed:false};
 const availableCashCents=s.cashCents-s.escrowCents;
 const covenantPass=c.direction==="min"?c.actual>=c.threshold:c.actual<=c.threshold;
 return{ready:true,reasons,availableCashCents,coverage:s.debtServiceCents===0?null:availableCashCents/s.debtServiceCents,coverageReason:s.debtServiceCents===0?"couverture nd : service de dette nul":"liquidité disponible / service de dette",covenantPass,covenantMargin:c.direction==="min"?c.actual-c.threshold:c.threshold-c.actual,decided:0,writePerformed:false,mention:"Liquidité hors séquestre, covenant seulement paramétré par contrat, aucune décision bancaire automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Dette et liquidité programme avec séquestre isolé, covenants sourcés et validation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_FINDEBTLIQUIDITY=api;if(typeof module!=="undefined")module.exports=api;
})();
