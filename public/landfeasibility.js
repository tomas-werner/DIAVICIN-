// DIAVICIN Foncier — faisabilité et scénarios — lot 81, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const cents=v=>v===null?null:Math.round(v*100);
const first=(r,names)=>{for(const n of names){const v=num(r[n]);if(v!==null)return v}return null};
function build(entries){
  let scenarios=0,incompletes=0,recettesCents=0,coutsCents=0;const versions=new Set();
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form);
    if(!/foncier|faisabilite|prospection|acquisition/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    let recettes=first(r,['Recettes prévues','Recettes prevues','Recettes prévisionnelles','Chiffre d’affaires prévisionnel','Chiffre d\'affaires prévisionnel','CA prévisionnel']);
    const surface=first(r,['Surface vendable m²','Surface vendable','Surface commercialisable m²']);
    const prix=first(r,['Prix de vente m²','Prix vente m²','Prix m² de vente']);
    if(recettes===null&&surface!==null&&prix!==null)recettes=surface*prix;
    const couts=[
      first(r,['Prix demandé MAD','Coût terrain','Cout terrain','Prix terrain']),
      first(r,['Coût travaux','Cout travaux','Budget travaux','Coût de construction']),
      first(r,['Frais','Frais annexes','Coûts annexes','Couts annexes'])
    ].filter(v=>v!==null);
    if(recettes===null||!couts.length){incompletes++;continue}
    scenarios++;recettesCents+=cents(recettes);coutsCents+=couts.reduce((a,v)=>a+cents(v),0);
    const version=String(r.Version||r.Scénario||r.Scenario||'').trim();if(version)versions.add(norm(version));
  }
  const margeCents=recettesCents-coutsCents;
  const margePct=recettesCents?Math.round(margeCents/recettesCents*1000)/10:null;
  const stressCents=Math.round(recettesCents*0.9)-Math.round(coutsCents*1.1);
  return{scenarios,versions:versions.size,incompletes,recettesCents,coutsCents,margeCents,margePct,stressCents,
    mention:'Scénarios calculés sur recettes et coûts saisis ; stress recettes −10 % / coûts +10 %. GIS, quotes-parts, servitudes et décision d’investissement serveur restent à valider.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_LANDFEASIBILITY=api;if(typeof module!=='undefined')module.exports=api;})();
