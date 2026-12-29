// DIAVICIN Workflows — SLA, délais et escalades proposées — lot 75, local, validation humaine.
(function(){
function build(entries,now){const ref=now?new Date(now).getTime():Date.now();let enAttente=0,dansDelai=0,aRelancer=0,escalade=0,sansDate=0;
 for(const e of entries||[]){const r=e.record||{};if(r.Statut!=='En attente validation')continue;enAttente++;const d=new Date(r._updatedAt||r._createdAt||r.Date||'');if(Number.isNaN(d.getTime())){sansDate++;continue}const age=Math.floor((ref-d.getTime())/86400000);if(age<=2)dansDelai++;else if(age<=7)aRelancer++;else escalade++}
 return{enAttente,dansDelai,aRelancer,escalade,sansDate,mention:'Seuils de préparation 2/7 jours à paramétrer par la société ; notifications et moteur central serveur restent des portes'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_WORKFLOWSLA=api;if(typeof module!=='undefined')module.exports=api;})();
