// DIAVICIN Échéancier fiscal — obligations paramétrées par la société, aucune date réglementaire imposée.
(function(){
function build(entries,today){const now=today?new Date(today+'T00:00:00Z'):new Date();const rows=[];let late=0,due30=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();if(!/fiscal|tva|déclaration|declaration|taxe|échéancier|echeancier/.test(s))continue;const r=e.record||{};
 if(['Annulé','Rejeté','Clôturé','Validé'].includes(r.Statut))continue;if(!r.Échéance)continue;
 const d=Math.round((new Date(r.Échéance+'T00:00:00Z')-now)/86400000);
 if(d<0)late++;else if(d<=30)due30++;
 rows.push({reference:r.Référence||'',libelle:r.Libellé||'',echeance:r.Échéance,joursRestants:d,statut:r.Statut||''})}
rows.sort((a,b)=>a.joursRestants-b.joursRestants);
return{total:rows.length,late,due30,rows}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_TAXCALENDAR=api;if(typeof module!=='undefined')module.exports=api;})();
