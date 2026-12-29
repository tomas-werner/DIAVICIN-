// DIAVICIN Paie — simulateur paramétré par la société (taux/plafonds/tranches à valider), aucun taux réglementaire imposé.
(function(){
function simulate(brutCents,params){const brut=Math.round(brutCents||0);const p=params||{};
 const cot=(p.cotisations||[]).map(c=>{const base=c.plafondCents?Math.min(brut,c.plafondCents):brut;
  return{nom:c.nom||'Cotisation',taux:Number(c.taux)||0,baseCents:base,montantCents:Math.round(base*(Number(c.taux)||0)/100)}});
 const totalCot=cot.reduce((a,c)=>a+c.montantCents,0);const imposable=Math.max(0,brut-totalCot-(p.abattementCents||0));
 let ir=0,prev=0;for(const t of (p.tranchesIR||[])){const cap=t.plafondCents||Infinity;const taxable=Math.max(0,Math.min(imposable,cap)-prev);
  ir+=Math.round(taxable*(Number(t.taux)||0)/100);prev=cap;if(imposable<=cap)break}
 const net=brut-totalCot-ir+(p.primesNettesCents||0)-(p.avancesCents||0);
 return{brutCents:brut,cotisations:cot,totalCotisationsCents:totalCot,imposableCents:imposable,irCents:ir,netCents:net,
  mention:'Paramètres à valider par la société / expert paie — simulation, pas un bulletin officiel'}}
function build(entries){let bulletins=0,masseCents=0;for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(/bulletin|paie|élément.*paie/.test(s)){bulletins++;const x=Number(String(r['Salaire brut']||r['Montant TTC']||'').replace(/\s/g,'').replace(',','.'));if(Number.isFinite(x))masseCents+=Math.round(x*100)}}
 return{bulletins,masseCents}}
const api={build,simulate};if(typeof window!=='undefined')window.DIAVICIN_PAYROLL=api;if(typeof module!=='undefined')module.exports=api;})();
