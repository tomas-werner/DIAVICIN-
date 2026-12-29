// DIAVICIN trésorerie 13 semaines — prévisionnel sur échéances saisies, classification explicite.
(function(){
const cents=v=>{const n=Math.round(parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'))*100);return Number.isFinite(n)?n:0};
const IN=/encaiss|appels? de fonds|recette|vente|loyer reçu|acompte client|séquestre débloqué/i;
const OUT=/achat|fournisseur|paie|salaire|chantier|situation de travaux|taxe|impôt|charge|décaiss|remboursement/i;
function classify(e){const r=e.record||{};const txt=(e.module+' '+e.form+' '+(r.Libellé||''));
  if(IN.test(txt))return 'entree';if(OUT.test(txt))return 'sortie';return 'inconnu';}
function forecast(entries,today,weeks){
  const t=today||new Date().toISOString().slice(0,10);const W=weeks||13;
  const rows=Array.from({length:W+2},(_,i)=>({semaine:i===0?'En retard':i<=W?'S+'+i:'Au-delà',
    entreesCents:0,sortiesCents:0,inconnuCents:0,netCents:0,cumulCents:0,lignes:0}));
  for(const e of entries||[]){const r=e.record||{};
    if(['Annulé','Rejeté','Clôturé'].includes(r.Statut))continue;
    const ech=r['Échéance']||r.Date;if(!ech)continue;
    const days=Math.floor((Date.parse(ech+'T00:00:00Z')-Date.parse(t+'T00:00:00Z'))/86400000);
    const idx=days<0?0:days>=W*7?W+1:Math.floor(days/7)+1;
    const row=rows[idx],amt=cents(r['Montant TTC']),kind=classify(e);row.lignes++;
    if(kind==='entree')row.entreesCents+=amt;else if(kind==='sortie')row.sortiesCents+=amt;else row.inconnuCents+=amt;}
  let cumul=0;for(const row of rows){row.netCents=row.entreesCents-row.sortiesCents;cumul+=row.netCents;row.cumulCents=cumul;}
  return{rows,totalEntreesCents:rows.reduce((a,r)=>a+r.entreesCents,0),
    totalSortiesCents:rows.reduce((a,r)=>a+r.sortiesCents,0),
    totalInconnuCents:rows.reduce((a,r)=>a+r.inconnuCents,0)};
}
const api={forecast,classify,cents};
if(typeof window!=='undefined')window.DIAVICIN_TREASURY=api;
if(typeof module!=='undefined')module.exports=api;
})();
