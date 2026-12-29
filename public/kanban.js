// DIAVICIN Kanban workflows — vue des saisies par statut, aucune transition automatique.
(function(){
const cents=v=>{const n=Math.round(parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'))*100);return Number.isFinite(n)?n:0};
function board(entries,statuses){
  const cols=(statuses||[]).map(s=>({status:s,cards:[],ttcCents:0}));
  const by=new Map(cols.map(c=>[c.status,c]));
  for(const e of entries||[]){const r=e.record||{};const st=r.Statut||'Brouillon';
    if(!by.has(st)){const c={status:st,cards:[],ttcCents:0};cols.push(c);by.set(st,c);}
    const col=by.get(st);col.ttcCents+=cents(r['Montant TTC']);
    col.cards.push({module:e.module,form:e.form,reference:r.Référence||'',libelle:r.Libellé||'',
      responsable:r.Responsable||'',echeance:r['Échéance']||'',priorite:r.Priorité||'Normale',ttcCents:cents(r['Montant TTC'])});}
  for(const c of cols)c.cards.sort((a,b)=>(a.echeance||'9999').localeCompare(b.echeance||'9999'));
  return{columns:cols,total:cols.reduce((a,c)=>a+c.cards.length,0)};
}
const api={board,cents};
if(typeof window!=='undefined')window.DIAVICIN_KANBAN=api;
if(typeof module!=='undefined')module.exports=api;
})();
