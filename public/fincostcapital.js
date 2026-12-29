// DIAVICIN lot 225 — coût du capital et comparables prudents, patterns réécrits, production NO-GO.
(function(){
const ROWS=[
 {element:"Coût de la dette",regle:"Taux, fiscalité et source seulement validés par la société",garde:"Aucun taux réglementaire inventé",preuve:"Contrat et hypothèse versionnée"},
 {element:"Coût des fonds propres",regle:"Méthode, paramètres et limites explicites",garde:"Aucun bêta ni prime inventé",preuve:"Registre d'hypothèses"},
 {element:"Pondérations",regle:"Dette et fonds propres totalisent 100 %",garde:"Pondération invalide bloquante",preuve:"Structure cible approuvée"},
 {element:"Comparables",regle:"Population, période, exclusions et source datée",garde:"Échantillon incomplet = nd motivé",preuve:"Tableau de justification"},
 {element:"Usage",regle:"Sensibilités et approbation distincte avant décision",garde:"Aucun objectif de valeur automatique",preuve:"Porte usage décisionnel"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
function wacc(s){s=s||{};const reasons=[];
 if(![s.debtWeight,s.equityWeight,s.afterTaxDebtCost,s.equityCost].every(Number.isFinite))reasons.push("pondérations et coûts numériques requis");
 if(Number.isFinite(s.debtWeight)&&Number.isFinite(s.equityWeight)&&(s.debtWeight<0||s.equityWeight<0||Math.abs(s.debtWeight+s.equityWeight-1)>1e-9))reasons.push("pondérations positives totalisant 100 % requises");
 if((Number.isFinite(s.afterTaxDebtCost)&&s.afterTaxDebtCost<0)||(Number.isFinite(s.equityCost)&&s.equityCost<0))reasons.push("coûts négatifs refusés");
 if(!txt(s.source)||!txt(s.assumptionVersion)||!txt(s.preparer)||!txt(s.approver)||s.preparer===s.approver)reasons.push("source, version et approbation distincte requises");
 if(reasons.length)return{ready:false,reasons,decided:0,writePerformed:false};
 const value=s.debtWeight*s.afterTaxDebtCost+s.equityWeight*s.equityCost;
 return{ready:true,reasons,value,formula:"poids dette × coût dette après impôt + poids fonds propres × coût fonds propres",substitution:s.debtWeight+" × "+s.afterTaxDebtCost+" + "+s.equityWeight+" × "+s.equityCost,decided:0,writePerformed:false,mention:"Coût du capital conditionné aux hypothèses sourcées et approuvées, aucune décision automatique."};}
function comparable(s){s=s||{};if(!Array.isArray(s.values)||s.values.length<3||s.values.some(v=>!Number.isFinite(v))||!txt(s.population)||!txt(s.period)||!txt(s.exclusions)||!txt(s.source))return{status:"nd",reason:"au moins trois valeurs finies et population/période/exclusions/source requis"};
 const sorted=[...s.values].sort((a,b)=>a-b);const mid=Math.floor(sorted.length/2);const median=sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
 return{status:"ok",median,count:sorted.length,justification:s.population+" · "+s.period+" · exclusions : "+s.exclusions+" · "+s.source};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Coût du capital et comparables seulement sous sources datées, hypothèses versionnées et validation distincte, production NO-GO."}}
const api={ROWS,build,wacc,comparable};if(typeof window!=="undefined")window.DIAVICIN_FINCOSTCAPITAL=api;if(typeof module!=="undefined")module.exports=api;
})();
