// DIAVICIN lot 129 — scénarios contrôle de gestion versionnés préparés, aucune décision automatique.
(function(){const cents=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0};
function build(entries){let scenarios=0,sansProprietaire=0,sansValidation=0,sansHypotheses=0,ecartCents=0;const versions=new Set();
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/scénario|scenario|contrôle de gestion|controle de gestion/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;scenarios++;
if(r.Version)versions.add(String(r.Version));if(!(r.Propriétaire||r.Responsable))sansProprietaire++;
if(!/oui|valid/i.test(String(r.Validation||r.Statut||'')))sansValidation++;
if(!(r.Hypothèses||r.Hypotheses))sansHypotheses++;
ecartCents+=cents(r['Montant scénario']??r.Scénario)-cents(r['Montant réel']??r.Réel)}
return{scenarios,versions:versions.size,sansProprietaire,sansValidation,sansHypotheses,ecartCents,auto:0,mention:'Scénarios versionnés préparés, écarts scénario/réel en centimes exacts ; propriétaire, hypothèses et validation à compléter humainement, aucune décision automatique.'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_MGMTSCENARIOS=api;if(typeof module!=='undefined')module.exports=api;})();
