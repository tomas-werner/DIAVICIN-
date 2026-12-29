// DIAVICIN agenda/relances — dérivé des échéances saisies, rien d'inventé.
(function(){
const CLOSED=['Clôturé','Annulé','Validé'];
function build(entries,today){
  const t=today||new Date().toISOString().slice(0,10);
  const add=d=>{const x=new Date(t+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+d);return x.toISOString().slice(0,10)};
  const buckets={retard:[],aujourdhui:[],semaine:[],mois:[]};
  for(const e of entries||[]){const r=e.record||{};const ech=r['Échéance'];
    if(!ech||CLOSED.includes(r.Statut))continue;
    const item={module:e.module,form:e.form,reference:r.Référence||'',libelle:r.Libellé||'',responsable:r.Responsable||'',echeance:ech,statut:r.Statut||'Brouillon',priorite:r.Priorité||'Normale'};
    if(ech<t)buckets.retard.push(item);else if(ech===t)buckets.aujourdhui.push(item);
    else if(ech<=add(7))buckets.semaine.push(item);else if(ech<=add(30))buckets.mois.push(item);}
  for(const k of Object.keys(buckets))buckets[k].sort((a,b)=>a.echeance.localeCompare(b.echeance));
  return{...buckets,total:Object.values(buckets).reduce((a,b)=>a+b.length,0)};
}
function relanceText(item){
  return 'Bonjour '+(item.responsable||'')+', relance DIAVICIN : « '+(item.libelle||item.reference)+' » ('+item.reference+') échéance '+item.echeance+', statut '+item.statut+'. Merci de mettre à jour ou de soumettre à validation.';
}
const api={build,relanceText};
if(typeof window!=='undefined')window.DIAVICIN_AGENDA=api;
if(typeof module!=='undefined')module.exports=api;
})();
