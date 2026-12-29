// DIAVICIN lot 123 — tarifs versionnés préparés, centimes exacts, aucune application automatique.
(function(){function cents(v){const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0}
function build(entries){let versions=0,sansDate=0,chevauchements=0;const seen=new Map();let totalCents=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/tarif|prix|référentiel|referentiel/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;versions++;
const debut=r['Date début']||r['Valide dès']||r.Date||'';if(!debut)sansDate++;
totalCents+=cents(r.Prix??r.Tarif??r['Montant TTC']);
const key=(r.Article||r.Prestation||r.Libellé||'')+'|'+debut;if(debut&&seen.has(key))chevauchements++;seen.set(key,1)}
return{versions,sansDate,chevauchements,totalCents,auto:0,mention:'Tarifs versionnés préparés : chevauchements signalés, aucune application automatique aux documents existants.'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_TARIFFVERSIONS=api;if(typeof module!=='undefined')module.exports=api;})();
