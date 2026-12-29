// DIAVICIN lot 221 — patterns finance réécrits et adaptés Maroc/immobilier, aucune copie du pack externe, production NO-GO.
(function(){
const ROWS=[
 {element:"Compte de résultat",regle:"Produits, coûts chantier, frais, dotations, intérêts et impôt saisi/paramétré",garde:"Aucun taux fiscal inventé",preuve:"Formules + sources"},
 {element:"Bilan immobilier",regle:"Stocks/TF, travaux en cours, créances VEFA, séquestre, dettes et fonds propres",garde:"Séquestre ≠ trésorerie disponible",preuve:"Réconciliation"},
 {element:"Flux",regle:"Résultat + dotations − variation BFR − CAPEX + financement",garde:"Ouverture banque, pas grand livre seul",preuve:"Rapprochement bancaire"},
 {element:"BFR VEFA",regle:"Créances + stocks/travaux − fournisseurs − avances clients",garde:"Appels émis ≠ encaissés",preuve:"Échéancier par dossier"},
 {element:"Trésorerie 13 semaines",regle:"Encaissements et décaissements datés, séquestre isolé",garde:"Aucun solde inventé",preuve:"Relevés + prévisions sourcées"}];
const FIELDS=["revenueCents","operatingCostsCents","depreciationCents","interestCents","taxCents","assetsCents","liabilitiesCents","equityCents","openingCashCents","closingCashCents","workingCapitalChangeCents","capexCents","financingCashFlowCents","escrowCents"];
function calculate(s){s=s||{};const missing=FIELDS.filter(f=>!Number.isInteger(s[f]));
 if(missing.length)return{ready:false,missing,reasons:["champs entiers manquants : "+missing.join(", ")],writePerformed:false};
 const operatingProfitCents=s.revenueCents-s.operatingCostsCents-s.depreciationCents;
 const netIncomeCents=operatingProfitCents-s.interestCents-s.taxCents;
 const balanceGapCents=s.assetsCents-s.liabilitiesCents-s.equityCents;
 const operatingCashFlowCents=netIncomeCents+s.depreciationCents-s.workingCapitalChangeCents;
 const netCashFlowCents=operatingCashFlowCents-s.capexCents+s.financingCashFlowCents;
 const cashGapCents=s.openingCashCents+netCashFlowCents-s.closingCashCents;
 const availableCashCents=s.closingCashCents-s.escrowCents;
 const reasons=[];if(balanceGapCents!==0)reasons.push("bilan non équilibré");if(cashGapCents!==0)reasons.push("trésorerie non réconciliée");if(availableCashCents<0)reasons.push("séquestre supérieur à la trésorerie déclarée");
 return{ready:reasons.length===0,reasons,operatingProfitCents,netIncomeCents,balanceGapCents,operatingCashFlowCents,netCashFlowCents,cashGapCents,availableCashCents,writePerformed:false};
}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Modèle trois états adapté promotion immobilière : centimes exacts, BFR VEFA, séquestre isolé et trésorerie réconciliée, aucune écriture automatique, production NO-GO."}}
const api={FIELDS,ROWS,build,calculate};if(typeof window!=="undefined")window.DIAVICIN_FINTHREESTATEMENT=api;if(typeof module!=="undefined")module.exports=api;
})();
