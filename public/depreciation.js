// DIAVICIN Immobilisations — plans d'amortissement paramétrés (linéaire/dégressif), centimes exacts, règles à valider par la société.
(function(){
function plan(costCents,years,method,coef,startYear){const C=Math.round(costCents||0),n=Math.max(0,Math.round(years||0));if(!C||!n)return{rows:[],totalCents:0};
 let vnc=C,cumul=0;const rows=[];const rate=method==='degressif'?(Number(coef)||1.5)/n:1/n;
 for(let i=1;i<=n;i++){let dot;if(i===n)dot=vnc;else if(method==='degressif'){dot=Math.round(vnc*rate);const linear=Math.round(vnc/(n-i+1));if(linear>dot)dot=linear}else dot=Math.round(C/n);
  if(dot>vnc)dot=vnc;vnc-=dot;cumul+=dot;rows.push({annee:(startYear||0)?startYear+i-1:i,dotationCents:dot,cumulCents:cumul,vncCents:vnc})}
 return{rows,totalCents:cumul}}
function build(entries){let actifs=0,cessions=0,totalCents=0;for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(/actif|immobilisation|amortissement/.test(s)){actifs++;const x=Number(String(r['Montant TTC']||'').replace(/\s/g,'').replace(',','.'));if(Number.isFinite(x))totalCents+=Math.round(x*100)}
 if(/cession/.test(s))cessions++}
 return{actifs,cessions,totalCents}}
const api={build,plan};if(typeof window!=='undefined')window.DIAVICIN_DEPRECIATION=api;if(typeof module!=='undefined')module.exports=api;})();
