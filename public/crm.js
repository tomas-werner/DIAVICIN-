// DIAVICIN pipeline CRM — prospects, visites, offres, réservations, relances dues.
(function(){
const cents=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0};
function stage(e){
 const s=((e.module||'')+' '+(e.form||'')).toLowerCase();
 if(/réservation|reservation/.test(s))return'Réservations';
 if(/devis|offre/.test(s))return'Offres';
 if(/rendez-vous|visite/.test(s))return'Visites';
 if(/prospect/.test(s))return'Prospects';
 if(/client|acquéreur/.test(s))return'Clients';
 if(/réclamation/.test(s))return'Réclamations';
 return null;
}
function build(entries,today){
 const now=today?new Date(today+'T00:00:00Z'):new Date();
 const stages={Prospects:0,Visites:0,Offres:0,Réservations:0,Clients:0,Réclamations:0};
 const sources={};let budgetCents=0,overdue=0,total=0;const rows=[];
 for(const e of entries||[]){
  const st=stage(e);if(!st)continue;const r=e.record||{};
  if(['Annulé','Rejeté'].includes(r.Statut))continue;
  total++;stages[st]++;
  const budget=cents(r['Budget déclaré']||r['Montant TTC']);budgetCents+=budget;
  const source=String(r.Source||'Non renseignée').trim()||'Non renseignée';sources[source]=(sources[source]||0)+1;
  const due=r.Échéance&&new Date(r.Échéance+'T00:00:00Z')<now&&!['Validé','Clôturé'].includes(r.Statut);
  if(due)overdue++;
  rows.push({reference:r.Référence||'',libelle:r.Libellé||'',stage:st,statut:r.Statut||'',echeance:r.Échéance||'',budgetCents:budget,overdue:!!due});
 }
 rows.sort((a,b)=>(b.overdue-a.overdue)||String(a.echeance||'9999').localeCompare(String(b.echeance||'9999')));
 const conversionPct=stages.Prospects?Math.round(stages.Réservations/stages.Prospects*1000)/10:null;
 return{stages,sources,budgetCents,overdue,total,conversionPct,rows};
}
const api={build,stage,cents};
if(typeof window!=='undefined')window.DIAVICIN_CRM=api;
if(typeof module!=='undefined')module.exports=api;
})();
