// DIAVICIN SAV SLA & escalades — délais paramétrés par priorité, dépassements signalés.
(function(){
function build(entries,today,delaisJours){const now=today?new Date(today+'T00:00:00Z'):new Date();
 const delais=Object.assign({Critique:1,Haute:3,Normale:7,Basse:15},delaisJours||{});const rows=[];let breaches=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();if(!/ticket|sav|intervention|réclamation|reclamation/.test(s))continue;const r=e.record||{};
 if(['Annulé','Rejeté','Clôturé','Validé'].includes(r.Statut))continue;
 const prio=r.Priorité||'Normale';const limite=delais[prio]??7;
 const age=r.Date?Math.floor((now-new Date(r.Date+'T00:00:00Z'))/86400000):null;
 const breach=age!==null&&age>limite;if(breach)breaches++;
 rows.push({reference:r.Référence||'',libelle:r.Libellé||'',priorite:prio,ageJours:age,limiteJours:limite,escalade:breach?(age>limite*2?'Niveau 2 — direction':'Niveau 1 — responsable'):''})}
rows.sort((a,b)=>(b.ageJours||0)-(a.ageJours||0));
return{total:rows.length,breaches,rows}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_SLA=api;if(typeof module!=='undefined')module.exports=api;})();
