// DIAVICIN Inventaire physique & valorisation CMP — écarts signalés, aucune régularisation automatique.
(function(){
const num=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?x:0};
function build(entries){const rows=[];let ecarts=0,valeurCents=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();if(!/inventaire|article|stock/.test(s))continue;const r=e.record||{};
 if(['Annulé','Rejeté'].includes(r.Statut))continue;
 const theorique=num(r['Quantité théorique']||r['Quantité']||r.Quantite),physique=num(r['Quantité physique']||r['Quantité comptée']);
 const cmp=num(r['Coût moyen']||r['Prix unitaire']||r['Montant HT']);
 const ecart=physique-theorique;if(ecart!==0)ecarts++;
 const val=Math.round(physique*cmp*100);valeurCents+=val;
 rows.push({reference:r.Référence||'',libelle:r.Libellé||'',theorique,physique,ecart,valeurCents:val})}
return{total:rows.length,ecarts,valeurCents,rows}}
const api={build,num};if(typeof window!=='undefined')window.DIAVICIN_INVENTORY=api;if(typeof module!=='undefined')module.exports=api;})();
