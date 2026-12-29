// DIAVICIN lot 119 — votes AG syndic préparés, quorum/majorité paramétrés, aucun seuil légal inventé.
(function(){const num=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?x:0};
function tally(r){r=r||{};const total=num(r['Tantièmes totaux']),presents=num(r['Tantièmes présents']||r['Tantièmes presents']),pour=num(r['Votes pour']),contre=num(r['Votes contre']),abstention=num(r.Abstentions);
const quorumPct=num(r['Quorum % paramétré']),majoritePct=num(r['Majorité % paramétrée']);
return{total,presents,pour,contre,abstention,exprimes:pour+contre,presencePct:total?Math.round(presents/total*10000)/100:null,pourPct:(pour+contre)?Math.round(pour/(pour+contre)*10000)/100:null,quorumAtteint:quorumPct&&total?presents/total*100>=quorumPct:null,majoriteAtteinte:majoritePct&&(pour+contre)?pour/(pour+contre)*100>=majoritePct:null}}
function build(entries){let assemblees=0,sansParametres=0,presents=0;for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/syndic|copropri|assemblée|assemblee|\bAG\b/i.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;const t=tally(r);assemblees++;presents+=t.presents;if(t.quorumAtteint===null||t.majoriteAtteinte===null)sansParametres++}
return{assemblees,sansParametres,presents,auto:0,mention:'Dépouillement préparé seulement ; quorum et majorité nd sans paramètres saisis, aucune décision ni PV automatique.'}}
const api={build,tally};if(typeof window!=='undefined')window.DIAVICIN_AGVOTES=api;if(typeof module!=='undefined')module.exports=api;})();
