// DIAVICIN recherche globale — toutes saisies, accent-insensible, lecture seule.
(function(){
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function search(entries,query,limit){
  const q=norm(query).trim();const max=limit||50;
  if(!q)return{results:[],total:0,query:''};
  const terms=q.split(/\s+/);const out=[];
  for(const e of entries||[]){const r=e.record||{};
    const fields={reference:r.Référence||'',libelle:r.Libellé||'',responsable:r.Responsable||'',
      statut:r.Statut||'',module:e.module||'',form:e.form||''};
    const hay=norm(Object.values(fields).join(' ')+' '+Object.values(r).join(' '));
    if(!terms.every(t=>hay.includes(t)))continue;
    let score=0;
    if(norm(fields.reference)===q)score+=100;else if(norm(fields.reference).includes(q))score+=40;
    if(norm(fields.libelle).startsWith(q))score+=35;else if(norm(fields.libelle).includes(q))score+=25;
    if(norm(fields.responsable).includes(q))score+=10;
    out.push({...fields,score,date:r.Date||'',echeance:r['Échéance']||'',ttc:r['Montant TTC']||''});
  }
  out.sort((a,b)=>b.score-a.score||String(a.reference).localeCompare(String(b.reference)));
  return{results:out.slice(0,max),total:out.length,query};
}
const api={search,norm};
if(typeof window!=='undefined')window.DIAVICIN_SEARCH=api;
if(typeof module!=='undefined')module.exports=api;
})();
