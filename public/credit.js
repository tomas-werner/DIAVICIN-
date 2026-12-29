// DIAVICIN Crédits & séquestres — échéanciers paramétrés par la société, centimes exacts, ne remplace ni banque ni contrat.
(function(){
function schedule(principalCents,annualRatePct,months,startDate){const P=Math.round(principalCents||0),n=Math.max(0,Math.round(months||0));if(!P||!n)return{rows:[],totalInterestCents:0,totalPaidCents:0};
 const r=(Number(annualRatePct)||0)/100/12;const pay=r>0?Math.round(P*r/(1-Math.pow(1+r,-n))):Math.round(P/n);
 let bal=P,totI=0;const rows=[];const start=startDate?new Date(startDate+'T00:00:00Z'):null;
 for(let i=1;i<=n;i++){const interest=Math.round(bal*r);let principal=i===n?bal:pay-interest;if(principal>bal)principal=bal;
  const payment=principal+interest;bal-=principal;totI+=interest;
  let date='';if(start){const d=new Date(start);d.setUTCMonth(d.getUTCMonth()+i);date=d.toISOString().slice(0,10)}
  rows.push({n:i,date,paymentCents:payment,interestCents:interest,principalCents:principal,balanceCents:bal})}
 return{rows,totalInterestCents:totI,totalPaidCents:P+totI}}
function escrowRelease(totalCents,percents){const T=Math.round(totalCents||0);const ps=(percents||[]).map(Number);const sum=ps.reduce((a,b)=>a+b,0);
 if(Math.abs(sum-100)>0.001)return{ok:false,reason:'Les jalons doivent totaliser 100 % (actuel '+sum+' %)',rows:[]};
 let allocated=0;const rows=ps.map((p,i)=>{const amount=i===ps.length-1?T-allocated:Math.round(T*p/100);allocated+=amount;return{jalon:i+1,pourcent:p,amountCents:amount}});
 return{ok:true,rows,totalCents:T}}
function build(entries){let credits=0,seq=0,totalCents=0;for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(/financement|crédit|credit/.test(s))credits++;if(/séquestre|sequestre/.test(s)){seq++;const x=Number(String(r['Montant TTC']||'').replace(/\s/g,'').replace(',','.'));if(Number.isFinite(x))totalCents+=Math.round(x*100)}}
 return{credits,sequestres:seq,totalCents,exemple:schedule(100000000,5,12,'2026-01-01').rows.length}}
const api={build,schedule,escrowRelease};if(typeof window!=='undefined')window.DIAVICIN_CREDIT=api;if(typeof module!=='undefined')module.exports=api;})();
