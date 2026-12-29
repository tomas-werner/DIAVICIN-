// DIAVICIN lot 101 — copié/adapté de DIAVIFIN backend/matching.py, local, propositions seulement.
(function(){
const cents=v=>Math.round(Number(String(v??0).replace(",","."))*100)||0;
function propose(left,right){const used=new Set(),pairs=[],ambiguous=[];
 for(const l of left||[]){const c=(right||[]).filter(r=>!used.has(r.id)&&cents(r.montant)===-cents(l.montant)&&cents(l.montant)!==0);
  if(c.length===1){used.add(c[0].id);pairs.push({left:l.id,right:c[0].id,montantCents:Math.abs(cents(l.montant)),evidence:l.ref&&l.ref===c[0].ref?"reference+montant":"montant"});}
  else if(c.length>1)ambiguous.push({left:l.id,candidates:c.map(x=>x.id)});}
 return{pairs,ambiguous,writePerformed:false};}
function partial(amount,targets){let rest=Math.abs(cents(amount));const alloc=[];
 for(const t of targets||[]){if(rest<=0)break;const take=Math.min(rest,Math.abs(cents(t.montant)));if(take>0){alloc.push({id:t.id,montantCents:take});rest-=take;}}
 return{allocations:alloc,resteCents:rest,writePerformed:false};}
function build(entries){const rows=(entries||[]).filter(e=>!["Annulé","Rejeté"].includes((e.record||{}).Statut));
 return{saisies:rows.length,modules:new Set(rows.map(e=>e.module)).size,modes:2,auto:0,
 mention:"Matching copié/adapté de DIAVIFIN : paires uniques montant exact opposé, ambiguïtés signalées, allocations partielles proposées, aucun lettrage automatique, persistance serveur à prouver."};}
const api={propose,partial,build};if(typeof window!=="undefined")window.DIAVICIN_MATCHING=api;if(typeof module!=="undefined")module.exports=api;})();
