// DIAVICIN échéancier VEFA / appels de fonds — jalons paramétrables par société,
// centimes exacts, reliquat sur le dernier jalon. Ne remplace ni notaire ni contrat.
(function(){
function build(totalMad,jalons){
  const totalCents=Math.round((parseFloat(String(totalMad??'').replace(/\s/g,'').replace(',','.'))||0)*100);
  const list=(jalons||[]).map(j=>({label:String(j.label||'Jalon'),pct:parseFloat(j.pct)||0,date:j.date||''}))
    .filter(j=>j.pct>0);
  const pctTotal=list.reduce((a,j)=>a+j.pct,0);
  const errors=[];
  if(totalCents<=0)errors.push('Montant total positif requis');
  if(!list.length)errors.push('Au moins un jalon requis');
  if(Math.abs(pctTotal-100)>0.001)errors.push('Les jalons doivent totaliser 100 % (actuel : '+pctTotal+' %)');
  if(errors.length)return{rows:[],errors,totalCents,pctTotal};
  let allocated=0;
  const rows=list.map((j,i)=>{
    const cents=i===list.length-1?totalCents-allocated:Math.round(totalCents*j.pct/100);
    allocated+=cents;
    return{label:j.label,pct:j.pct,date:j.date,cents,cumulCents:allocated,
      resteCents:totalCents-allocated};
  });
  return{rows,errors:[],totalCents,pctTotal:100};
}
const DEFAULT_JALONS=[
  {label:'Réservation / signature',pct:10},{label:'Fondations',pct:20},
  {label:'Gros œuvre / plancher',pct:30},{label:'Second œuvre',pct:25},
  {label:'Livraison / remise des clés',pct:15}];
const api={build,DEFAULT_JALONS};
if(typeof window!=='undefined')window.DIAVICIN_SCHEDULE=api;
if(typeof module!=='undefined')module.exports=api;
})();
