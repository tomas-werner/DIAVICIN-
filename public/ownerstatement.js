// DIAVICIN lot 118 — relevés propriétaires locatifs préparés, honoraires paramétrés par la société.
(function(){const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function statement(r){r=r||{};const loyer=cents(r['Loyer encaissé']||r['Loyer mensuel']),charges=cents(r.Charges),taux=Number(String(r['Honoraires %']||'').replace(',','.'))||0;
const honoraires=Math.round(loyer*taux/100);return{loyerCents:loyer,chargesCents:charges,honorairesCents:honoraires,netCents:loyer-charges-honoraires,impaye:/impay|retard/i.test(r.Statut||'')}} 
function build(entries){let releves=0,impayes=0,loyersCents=0,netCents=0;for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/locatif|bail|loyer|propriétaire/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;const x=statement(r);releves++;if(x.impaye)impayes++;loyersCents+=x.loyerCents;netCents+=x.netCents}
return{releves,impayes,loyersCents,netCents,auto:0,mention:'Relevés préparés en centimes exacts, honoraires seulement si le taux est saisi ; aucun paiement propriétaire automatique.'}}
const api={build,statement};if(typeof window!=='undefined')window.DIAVICIN_OWNERSTATEMENT=api;if(typeof module!=='undefined')module.exports=api;})();
