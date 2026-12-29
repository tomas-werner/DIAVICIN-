// DIAVICIN BI — fraîcheur et couverture des snapshots — lot 72, local, validation humaine.
(function(){
function build(entries,now){const list=entries||[];const ref=now?new Date(now).getTime():Date.now();const mods=new Set();let recentes=0,anciennes=0,sansDate=0,latest=null;
 for(const e of list){mods.add(e.module);const r=e.record||{};const d=new Date(r._updatedAt||r._createdAt||r.Date||'');if(Number.isNaN(d.getTime())){sansDate++;continue}if(!latest||d>latest)latest=d;if(ref-d.getTime()<=30*86400000)recentes++;else anciennes++}
 return{saisies:list.length,modules:mods.size,recentes,anciennes,sansDate,dernierSnapshot:latest?latest.toISOString():null,mention:'Fraîcheur calculée sur les dates de saisie ; entrepôt BI serveur et snapshots datés restent à brancher sur Neon'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_BIFRESH=api;if(typeof module!=='undefined')module.exports=api;})();
