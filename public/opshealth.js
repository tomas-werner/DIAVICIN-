// DIAVICIN Supervision exploitation — portes, fraîcheur, alertes ; aucun secret affiché.
(function(){
function build(entries,gates){const list=entries||[];let pending=0,rejected=0;
for(const e of list){const st=(e.record||{}).Statut;if(st==='En attente validation')pending++;if(st==='Rejeté')rejected++}
const g=gates||{};
return{saisies:list.length,enAttente:pending,rejetes:rejected,
 productionAutorisee:!!g.production_authorized,
 portesOuvertes:Object.entries(g).filter(([k,v])=>k!=='production_authorized'&&v===false).map(([k])=>k),
 mention:'Pré-production NO-GO tant que les portes P0 ne sont pas prouvées'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_OPSHEALTH=api;if(typeof module!=='undefined')module.exports=api;})();
