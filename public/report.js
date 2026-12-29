// DIAVICIN rapport de synthèse — agrégats des saisies, aucune donnée inventée.
(function(){
const cents=v=>{const n=Math.round(parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'))*100);return Number.isFinite(n)?n:0};
function summarize(entries){
  const byModule={},byStatus={};let total=0,ttcCents=0,validatedCents=0;
  for(const e of entries||[]){const r=e.record||{};total++;ttcCents+=cents(r['Montant TTC']);
    if(['Validé','Clôturé'].includes(r.Statut))validatedCents+=cents(r['Montant TTC']);
    const m=byModule[e.module]||(byModule[e.module]={module:e.module,total:0,ttcCents:0,pending:0});
    m.total++;m.ttcCents+=cents(r['Montant TTC']);if(r.Statut==='En attente validation')m.pending++;
    byStatus[r.Statut||'Brouillon']=(byStatus[r.Statut||'Brouillon']||0)+1;}
  return{total,ttcCents,validatedCents,byStatus,
    modules:Object.values(byModule).sort((a,b)=>b.total-a.total)};
}
const api={summarize,cents};
if(typeof window!=='undefined')window.DIAVICIN_REPORT=api;
if(typeof module!=='undefined')module.exports=api;
})();
