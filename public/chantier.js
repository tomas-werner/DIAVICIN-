// DIAVICIN suivi chantier — avancement pondéré, réserves ouvertes, retenues de garantie.
(function(){
const cents=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0};
const num=v=>{const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)?n:null};
function build(entries,today){
 const now=today?new Date(today+'T00:00:00Z'):new Date();
 let weighted=0,weights=0,situations=0,reservesOpen=0,reservesOverdue=0,retenueCents=0,ttcCents=0;
 const rows=[];
 for(const e of entries||[]){
  const r=e.record||{};const s=((e.module||'')+' '+(e.form||'')).toLowerCase();
  if(!/chantier|travaux|situation|réserve|reserve|réception|reception|avancement/.test(s))continue;
  if(['Annulé','Rejeté'].includes(r.Statut))continue;
  const av=num(r['Avancement %']);const ttc=cents(r['Montant TTC']);ttcCents+=ttc;
  if(av!==null){situations++;const w=ttc>0?ttc:100;weighted+=Math.max(0,Math.min(100,av))*w;weights+=w;}
  const retenuePct=num(r['Retenue garantie %']);if(retenuePct!==null&&ttc>0)retenueCents+=Math.round(ttc*retenuePct/100);
  const isReserve=/réserve|reserve/.test(s);
  if(isReserve&&!['Validé','Clôturé'].includes(r.Statut)){
   reservesOpen++;
   if(r.Échéance&&new Date(r.Échéance+'T00:00:00Z')<now)reservesOverdue++;
  }
  rows.push({reference:r.Référence||'',libelle:r.Libellé||'',form:e.form||'',statut:r.Statut||'',avancement:av,echeance:r.Échéance||'',ttcCents:ttc});
 }
 rows.sort((a,b)=>String(a.echeance||'9999').localeCompare(String(b.echeance||'9999')));
 return{avancementPct:weights?Math.round(weighted/weights*10)/10:null,situations,reservesOpen,reservesOverdue,retenueCents,ttcCents,rows};
}
const api={build,cents};
if(typeof window!=='undefined')window.DIAVICIN_CHANTIER=api;
if(typeof module!=='undefined')module.exports=api;
})();
