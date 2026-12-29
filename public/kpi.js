// DIAVICIN KPI/BI — calculs purs sur les saisies existantes, aucune donnée inventée.
(function(){
const cents=v=>{const n=Math.round(parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'))*100);return Number.isFinite(n)?n:0};
const CLOSED=['Clôturé','Annulé'];
function compute(entries,today){
  const t=today||new Date().toISOString().slice(0,10);
  const byStatus={},byModule={};let total=0,pending=0,overdue=0,due7=0,validatedCents=0,totalCents=0,validated=0,decided=0;
  const in7=new Date(t+'T00:00:00Z');in7.setUTCDate(in7.getUTCDate()+7);const in7s=in7.toISOString().slice(0,10);
  for(const e of entries||[]){const r=e.record||{};total++;
    const st=r.Statut||'Brouillon';byStatus[st]=(byStatus[st]||0)+1;
    byModule[e.module]=(byModule[e.module]||0)+1;
    if(st==='En attente validation')pending++;
    if(st==='Validé'||st==='Clôturé'){validated++;validatedCents+=cents(r['Montant TTC'])}
    if(['Validé','Rejeté','Clôturé'].includes(st))decided++;
    totalCents+=cents(r['Montant TTC']);
    const ech=r['Échéance'];
    if(ech&&!CLOSED.includes(st)&&st!=='Validé'){if(ech<t)overdue++;else if(ech<=in7s)due7++;}
  }
  const topModules=Object.entries(byModule).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([module,count])=>({module,count}));
  return{total,pending,overdue,due7,byStatus,topModules,
    validatedCents,totalCents,
    approvalRate:decided?Math.round(validated/decided*100):null,
    avgTtcCents:total?Math.round(totalCents/total):0};
}
const fmtMad=c=>(c/100).toLocaleString('fr-MA',{minimumFractionDigits:2,maximumFractionDigits:2})+' MAD';
window.DIAVICIN_KPI={compute,fmtMad,cents};
})();
