// DIAVICIN lot 222 — patterns finance réécrits et adaptés Maroc/immobilier, aucune copie du pack externe, production NO-GO.
(function(){
const ROWS=[
 {element:"Drivers",regle:"Lots vendus, prix, jalons VEFA, coûts chantier et délais saisis",garde:"Driver sans source = non résolu",preuve:"Registre hypothèses"},
 {element:"Rolling forecast",regle:"Réel figé + prévision restante versionnée, écarts expliqués",garde:"Aucun écrasement du budget initial",preuve:"Historique des versions"},
 {element:"KPI",regle:"Formule, substitution, population, période, exclusions et source",garde:"Dénominateur nul = nd motivé",preuve:"Tableau de justification"},
 {element:"Scénarios",regle:"Base, prudent et stress avec paramètres société approuvés",garde:"Aucun scénario présenté comme certitude",preuve:"Sensibilités"},
 {element:"Valorisation programme",regle:"Flux datés, taux et valeur terminale seulement validés",garde:"Aucun taux ni objectif inventé",preuve:"Porte usage décisionnel"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
function variance(actualCents,forecastCents){if(!Number.isInteger(actualCents)||!Number.isInteger(forecastCents))return{status:"nd",reason:"montants entiers requis"};
 const varianceCents=actualCents-forecastCents;return{status:"ok",varianceCents,variancePct:forecastCents===0?null:varianceCents*100/Math.abs(forecastCents),reason:forecastCents===0?"pourcentage nd : prévision nulle":"écart calculé en centimes exacts"};}
function kpi(s){s=s||{};if(!txt(s.formula)||!txt(s.population)||!txt(s.period)||!txt(s.source)||!txt(s.owner))return{status:"nd",reason:"formule/population/période/source/propriétaire incomplets"};
 if(!Number.isFinite(s.numerator)||!Number.isFinite(s.denominator)||s.denominator===0)return{status:"nd",reason:"numérateur/dénominateur invalide ou nul",formula:s.formula};
 return{status:"ok",value:s.numerator/s.denominator,formula:s.formula,substitution:s.numerator+" / "+s.denominator,justification:s.population+" · "+s.period+" · "+s.source};}
function dcf(s){s=s||{};const reasons=[];if(!Array.isArray(s.cashFlowsCents)||!s.cashFlowsCents.length||s.cashFlowsCents.some(v=>!Number.isInteger(v)))reasons.push("flux datés en centimes requis");
 if(!Number.isFinite(s.discountRate)||s.discountRate<=-1)reasons.push("taux d'actualisation validé requis");if(!txt(s.rateSource)||!txt(s.assumptionVersion))reasons.push("source du taux et version d'hypothèses requises");
 if(!txt(s.preparer)||!txt(s.approver)||s.preparer===s.approver)reasons.push("approbation distincte requise");
 if(reasons.length)return{ready:false,reasons,decided:0,writePerformed:false};
 let value=0;s.cashFlowsCents.forEach((cf,i)=>{value+=cf/Math.pow(1+s.discountRate,i+1)});
 return{ready:true,reasons,valueCents:Math.round(value),decided:0,writePerformed:false,mention:"Valeur indicative conditionnée aux hypothèses approuvées, aucune décision automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Prévision par drivers, KPI reproductibles avec formules et justifications, valorisation seulement sous hypothèses approuvées, production NO-GO."}}
const api={ROWS,build,variance,kpi,dcf};if(typeof window!=="undefined")window.DIAVICIN_FINFORECASTKPI=api;if(typeof module!=="undefined")module.exports=api;
})();
