// DIAVICIN Achats — comparatif des offres et budget — lot 78, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const cents=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0};
function build(entries){const suppliers=new Set();let offres=0,min=null,max=0,budgetCents=0,sansFournisseur=0;
for(const e of entries||[]){const r=e.record||{};const x=norm(e.module+' '+e.form);if(!/achat|appel.*offre|devis|fournisseur|commande/.test(x))continue;if(['Annulé','Rejeté'].includes(r.Statut))continue;const t=cents(r['Montant TTC']??r.TTC);if(t<=0)continue;offres++;min=min===null?t:Math.min(min,t);max=Math.max(max,t);const f=String(r.Fournisseur||'').trim();if(f)suppliers.add(norm(f));else sansFournisseur++;budgetCents=Math.max(budgetCents,cents(r['Budget disponible']??r.Budget))}
return{offres,fournisseurs:suppliers.size,moinsDisanteCents:min||0,ecartCents:min===null?0:max-min,budgetCents,resteBudgetCents:budgetCents?budgetCents-(min||0):null,sansFournisseur,mention:'Comparatif indicatif sur saisies ; critères qualité/délai et attribution restent une décision humaine documentée'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_OFFERCOMPARE=api;if(typeof module!=='undefined')module.exports=api;})();
