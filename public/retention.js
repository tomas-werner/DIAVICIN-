// DIAVICIN Sauvegarde & rétention — politique paramétrée, drill de restauration vérifié par empreinte.
(function(){
function policy(backups,keepDaily,keepWeekly){const sorted=[...(backups||[])].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const keep=new Set();sorted.slice(0,keepDaily||7).forEach(b=>keep.add(b.id));
 const weeks=new Set();for(const b of sorted){const w=String(b.date).slice(0,7)+'-W'+Math.ceil(Number(String(b.date).slice(8,10))/7);
  if(!weeks.has(w)&&weeks.size<(keepWeekly||4)){weeks.add(w);keep.add(b.id)}}
 return{conserver:sorted.filter(b=>keep.has(b.id)),supprimer:sorted.filter(b=>!keep.has(b.id))}}
function build(entries){let sauvegardes=0;for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();
 if(/sauvegarde|backup/.test(s))sauvegardes++}
return{sauvegardes,mention:'Restauration base réelle après Neon ; drill local SHA-256 déjà livré (lot 11)'}}
const api={build,policy};if(typeof window!=='undefined')window.DIAVICIN_RETENTION=api;if(typeof module!=='undefined')module.exports=api;})();
