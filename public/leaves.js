// DIAVICIN Congés — jours ouvrés et soldes paramétrés par la société.
(function(){
function workdays(start,end,holidays){if(!start||!end)return 0;const hol=new Set(holidays||[]);let n=0;
 for(let d=new Date(start+'T00:00:00Z');d<=new Date(end+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1)){
  const day=d.getUTCDay();if(day!==0&&day!==6&&!hol.has(d.toISOString().slice(0,10)))n++}
 return n}
function balance(droitJours,prisJours,reportJours){return{disponible:(droitJours||0)+(reportJours||0)-(prisJours||0)}}
function build(entries){let demandes=0,enAttente=0,joursPris=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();if(!/congé|conge|absence/.test(s))continue;const r=e.record||{};
 if(['Annulé','Rejeté'].includes(r.Statut))continue;demandes++;if(r.Statut==='En attente validation')enAttente++;
 if(['Validé','Clôturé'].includes(r.Statut))joursPris+=workdays(r.Date,r.Échéance)}
return{demandes,enAttente,joursPris}}
const api={build,workdays,balance};if(typeof window!=='undefined')window.DIAVICIN_LEAVES=api;if(typeof module!=='undefined')module.exports=api;})();
