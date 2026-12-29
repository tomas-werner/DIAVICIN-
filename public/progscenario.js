// DIAVICIN Contrôle de gestion — rentabilité programme et scénarios — lot 74, local, validation humaine.
(function(){
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function cents(v){const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0}
function build(entries){let recettesCents=0,coutsCents=0;
 for(const e of entries||[]){const r=e.record||{};if(!['Validé','Clôturé','En attente validation'].includes(r.Statut))continue;const t=Math.abs(cents(r['Montant TTC']??r.TTC));const x=norm(e.module+' '+e.form);if(/vente|vefa|appel|encaissement|recette|commercial/.test(x))recettesCents+=t;else if(/chantier|achat|cout|budget|fournisseur|travaux/.test(x))coutsCents+=t}
 const margeCents=recettesCents-coutsCents;const margeStressCents=Math.round(recettesCents*.9)-Math.round(coutsCents*1.1);
 return{recettesCents,coutsCents,margeCents,margeStressCents,margePct:recettesCents?Math.round(margeCents/recettesCents*1000)/10:null,mention:'Scénario indicatif sur saisies classées ; analytique multi-axes serveur et coûts indirects restent à valider par la société'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_PROGSCENARIO=api;if(typeof module!=='undefined')module.exports=api;})();
