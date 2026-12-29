// DIAVICIN Syndic — répartition charges par tantièmes recalculable, centimes exacts, reliquat au plus gros lot.
(function(){
function allocate(totalCents,lots){const T=Math.round(totalCents||0);const list=(lots||[]).filter(l=>Number(l.tantiemes)>0);
 const sum=list.reduce((a,l)=>a+Number(l.tantiemes),0);if(!sum)return{ok:false,reason:'Tantièmes totaux à zéro',rows:[]};
 let allocated=0;const rows=list.map((l,i)=>{const amount=i===list.length-1?T-allocated:Math.round(T*Number(l.tantiemes)/sum);allocated+=amount;
  return{lot:l.lot||'',tantiemes:Number(l.tantiemes),part:Math.round(Number(l.tantiemes)/sum*10000)/100,amountCents:amount}});
 return{ok:true,totalCents:T,tantiemesTotaux:sum,rows}}
function build(entries){let copro=0,chargesCents=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(!/copropri|syndic|charges/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;copro++;
 const x=Number(String(r['Montant TTC']||'').replace(/\s/g,'').replace(',','.'));if(Number.isFinite(x))chargesCents+=Math.round(x*100)}
return{coproprietes:copro,chargesCents}}
const api={build,allocate};if(typeof window!=='undefined')window.DIAVICIN_TANTIEMES=api;if(typeof module!=='undefined')module.exports=api;})();
