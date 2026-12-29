// DIAVICIN Commissions commerciales — sur encaissé uniquement, taux paramétré par la société.
(function(){
const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function build(entries,tauxPct){const taux=Number(tauxPct)||0;const par={};let encaisse=0,total=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(!/encaissement|appel de fonds|paiement client/.test(s))continue;if(!['Validé','Clôturé'].includes(r.Statut))continue;
 const ttc=cents(r['Montant TTC']);encaisse+=ttc;total++;const who=r.Responsable||r.Commercial||'Non affecté';
 par[who]=(par[who]||0)+ttc}
const rows=Object.entries(par).map(([commercial,enc])=>({commercial,encaisseCents:enc,commissionCents:Math.round(enc*taux/100)})).sort((a,b)=>b.encaisseCents-a.encaisseCents);
return{total,encaisseCents:encaisse,taux,commissionCents:rows.reduce((a,r)=>a+r.commissionCents,0),rows,
 mention:taux?'Taux paramétré par la société':'Taux non paramétré : commission à 0, rien d’inventé'}}
const api={build,cents};if(typeof window!=='undefined')window.DIAVICIN_COMMISSIONS=api;if(typeof module!=='undefined')module.exports=api;})();
