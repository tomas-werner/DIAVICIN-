// DIAVICIN Fiscalité TVA — synthèse collectée/déductible depuis saisies, taux paramétrés, pas une télédéclaration.
(function(){
const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function build(entries,period,creditReporteCents){let collectee=0,deductible=0,htVentes=0,htAchats=0;const parTaux={};
 for(const e of entries||[]){const r=e.record||{};if(!['Validé','Clôturé'].includes(r.Statut))continue;
  if(period&&!(String(r.Date||'').startsWith(period)||String(r.Échéance||'').startsWith(period)))continue;
  const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const ht=cents(r['Montant HT']),tva=cents(r['Montant TVA']||r['TVA']);
  const taux=r['Taux TVA %']||r['TVA %']||'nd';
  if(/vente|vefa|appel de fonds|encaissement|facture client|loyer/.test(s)){collectee+=tva;htVentes+=ht;parTaux[taux]=(parTaux[taux]||0)+tva}
  else if(/achat|fournisseur|commande|réception/.test(s)){deductible+=tva;htAchats+=ht}}
 const credit=Math.round(creditReporteCents||0);const solde=collectee-deductible-credit;
 return{period:period||'toutes saisies validées',htVentesCents:htVentes,htAchatsCents:htAchats,collecteeCents:collectee,deductibleCents:deductible,creditReporteCents:credit,
  aPayerCents:Math.max(0,solde),creditAReporterCents:Math.max(0,-solde),parTaux,
  mention:'Synthèse de préparation — déclaration et taux à valider par la société / expert-comptable'}}
const api={build,cents};if(typeof window!=='undefined')window.DIAVICIN_VAT=api;if(typeof module!=='undefined')module.exports=api;})();
