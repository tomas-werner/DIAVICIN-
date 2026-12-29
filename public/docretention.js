// DIAVICIN lot 121 — rétention documentaire préparée, aucune suppression automatique, aucune durée légale inventée.
(function(){function build(entries,today){const now=today||new Date().toISOString().slice(0,10);let documents=0,aRevoir=0,sansEcheance=0,legalHold=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/ged|document|archive|pièce|piece|contrat/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;documents++;
const fin=r['Fin de rétention']||r['Date de rétention']||r['Échéance archivage']||'';
if(!fin)sansEcheance++;else if(fin<=now)aRevoir++;
if(/oui|true|hold|gel/i.test(String(r['Legal hold']||r['Gel juridique']||'')))legalHold++}
return{documents,aRevoir,sansEcheance,legalHold,auto:0,mention:'Rétention préparée depuis les dates saisies/paramétrées par la société : revue humaine, aucune suppression ni durée légale automatique.'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_DOCRETENTION=api;if(typeof module!=='undefined')module.exports=api;})();
