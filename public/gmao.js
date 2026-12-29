// DIAVICIN lot 120 — planning SAV et GMAO préventive préparés, aucune affectation automatique.
(function(){function build(entries,today){const now=today||new Date().toISOString().slice(0,10);let interventions=0,preventives=0,retards=0;const slots=new Map(),charge=new Map();
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/sav|maintenance|intervention|ticket|gmao/.test(s)||['Annulé','Rejeté','Clôturé','Soldé'].includes(r.Statut))continue;interventions++;
if(/prévent|prevent|gmao|maintenance/.test(s+' '+(r.Type||'').toLowerCase()))preventives++;
const due=r['Date échéance']||r.Échéance||r.Date||'';if(due&&due<now)retards++;
const who=r.Intervenant||r.Responsable||'';if(who){charge.set(who,(charge.get(who)||0)+1);const key=who+'|'+due;slots.set(key,(slots.get(key)||0)+1)}}
const conflits=[...slots.values()].filter(n=>n>1).length;
return{interventions,preventives,retards,conflits,intervenants:charge.size,auto:0,mention:'Planning préparé depuis les saisies : retards et conflits signalés, aucune affectation ni notification automatique.'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_GMAO=api;if(typeof module!=='undefined')module.exports=api;})();
