// DIAVICIN Administration — revue des accès et séparation des tâches — lot 76, local, validation humaine.
(function(){
function build(entries){const creators=new Set();let autoValidation=0,sansCreateur=0;
 for(const e of entries||[]){const r=e.record||{};const by=r._createdBy||'';if(by)creators.add(by);else sansCreateur++;const hist=Array.isArray(r._history)?r._history:[];if(by&&hist.some(h=>h&&h.by===by&&['approve','validate','close'].includes(h.action)))autoValidation++}
 return{saisies:(entries||[]).length,createurs:creators.size,autoValidation,sansCreateur,mention:'Anomalies à revoir humainement ; ABAC tenant/société/montant et RLS A/B restent à prouver sur base serveur'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_ACCESSREVIEW=api;if(typeof module!=='undefined')module.exports=api;})();
