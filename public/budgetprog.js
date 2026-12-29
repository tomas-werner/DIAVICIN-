// DIAVICIN Budget programme — initial/révisé/engagé/facturé/payé depuis saisies, centimes exacts.
(function(){
const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function build(entries){const b={initial:0,revise:0,engage:0,facture:0,paye:0};let total=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(['Annulé','Rejeté'].includes(r.Statut))continue;const ttc=cents(r['Montant TTC']);if(!ttc)continue;
 if(/budget/.test(s)){b.initial+=ttc;total++}
 else if(/avenant|révision budget|revision budget/.test(s))b.revise+=ttc;
 else if(/commande|marché|marche|engagement/.test(s))b.engage+=ttc;
 else if(/situation|facture/.test(s))b.facture+=ttc;
 else if(/paiement|décaissement|decaissement/.test(s))b.paye+=ttc}
const budgetTotal=b.initial+b.revise;
return{...b,budgetTotalCents:budgetTotal,resteEngagerCents:budgetTotal-b.engage,restePayerCents:b.facture-b.paye,total,
 tauxEngage:budgetTotal?Math.round(b.engage/budgetTotal*1000)/10:null}}
const api={build,cents};if(typeof window!=='undefined')window.DIAVICIN_BUDGETPROG=api;if(typeof module!=='undefined')module.exports=api;})();
