// DIAVICIN lot 104 — copié/adapté de DIAVIFIN backend/budget_builder.py, local, brouillons en plan.
(function(){
function distribute(amountCents,weights){const total=(weights||[]).reduce((s,w)=>s+Number(w||0),0);
 if(!total)return(weights||[]).map(()=>0);let rest=amountCents;
 return weights.map((w,i)=>{if(i===weights.length-1)return rest;
  const v=Math.floor(amountCents*Number(w||0)/total);rest-=v;return v;});}
function monthly(amountCents){return distribute(amountCents,Array(12).fill(1));}
function consolidate(lines){const by={};let totalCents=0;
 for(const l of lines||[]){by[l.axe||"nd"]=(by[l.axe||"nd"]||0)+Number(l.montantCents||0);totalCents+=Number(l.montantCents||0);}
 return{axes:by,totalCents,writePerformed:false};}
function build(entries){const rows=(entries||[]).filter(e=>!["Annulé","Rejeté"].includes((e.record||{}).Statut));
 return{saisies:rows.length,modules:new Set(rows.map(e=>e.module)).size,periodes:12,auto:0,
 mention:"Budget builder copié/adapté de DIAVIFIN : distribution par poids centimes exacts reliquat déterministe, allocation mensuelle 12 périodes, consolidation par axe, brouillons en plan seulement, approbation DAF serveur à prouver."};}
const api={distribute,monthly,consolidate,build};if(typeof window!=="undefined")window.DIAVICIN_BUDGETBUILDER=api;if(typeof module!=="undefined")module.exports=api;})();
