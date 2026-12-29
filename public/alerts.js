// DIAVICIN centre d'alertes — dérivé des saisies locales, rien d'inventé.
(function(){
const CLOSED=['Clôturé','Annulé'];
function build(entries,today){
  const t=today||new Date().toISOString().slice(0,10);
  const alerts=[];const refs=new Map();
  for(const e of entries||[]){const r=e.record||{};const ref=String(r.Référence||'').trim();
    if(ref){const k=ref.toLowerCase();refs.set(k,(refs.get(k)||0)+1);}}
  for(const e of entries||[]){const r=e.record||{};const open=!CLOSED.includes(r.Statut);
    const base={module:e.module,form:e.form,reference:r.Référence||'',libelle:r.Libellé||'',statut:r.Statut||'Brouillon'};
    if(open&&r['Échéance']&&r['Échéance']<t)alerts.push({...base,level:'critique',type:'retard',message:'Échéance dépassée : '+r['Échéance']});
    else if(open&&r['Échéance']===t)alerts.push({...base,level:'haute',type:'aujourdhui',message:"Échéance aujourd'hui"});
    if(r.Statut==='En attente validation')alerts.push({...base,level:'haute',type:'validation',message:'En attente de validation'});
    if(r.Statut==='Rejeté')alerts.push({...base,level:'haute',type:'rejete',message:'Ligne rejetée à corriger'});
    if(open&&!String(r.Responsable||'').trim())alerts.push({...base,level:'normale',type:'responsable',message:'Responsable manquant'});
    if(open&&!r.Date)alerts.push({...base,level:'normale',type:'date',message:'Date manquante'});
    const ref=String(r.Référence||'').trim().toLowerCase();
    if(ref&&refs.get(ref)>1)alerts.push({...base,level:'critique',type:'doublon',message:'Référence en doublon entre formulaires'});
  }
  const rank={critique:0,haute:1,normale:2};
  alerts.sort((a,b)=>rank[a.level]-rank[b.level]||a.reference.localeCompare(b.reference));
  return{alerts,total:alerts.length,
    critiques:alerts.filter(a=>a.level==='critique').length,
    hautes:alerts.filter(a=>a.level==='haute').length};
}
const api={build};
if(typeof window!=='undefined')window.DIAVICIN_ALERTS=api;
if(typeof module!=='undefined')module.exports=api;
})();
