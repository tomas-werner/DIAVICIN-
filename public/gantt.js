// DIAVICIN Planning / Gantt projets — phases depuis saisies, retards signalés, lecture seule.
(function(){
function build(entries,today){const now=today?new Date(today+'T00:00:00Z'):new Date();const rows=[];let late=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();if(!/phase|planning|programme|projet|jalon/.test(s))continue;const r=e.record||{};
 if(['Annulé','Rejeté'].includes(r.Statut))continue;
 const debut=r.Date||'',fin=r.Échéance||'';const av=Number(r['Avancement %'])||0;
 const retard=fin&&new Date(fin+'T00:00:00Z')<now&&av<100&&!['Validé','Clôturé'].includes(r.Statut);if(retard)late++;
 let duree=null;if(debut&&fin)duree=Math.round((new Date(fin)-new Date(debut))/86400000);
 rows.push({reference:r.Référence||'',libelle:r.Libellé||'',debut,fin,dureeJours:duree,avancement:av,statut:r.Statut||'',retard:!!retard})}
rows.sort((a,b)=>String(a.debut||'9999').localeCompare(String(b.debut||'9999')));
return{total:rows.length,late,rows}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_GANTT=api;if(typeof module!=='undefined')module.exports=api;})();
