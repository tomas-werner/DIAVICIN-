// DIAVICIN lot 102 — copié/adapté de DIAVIFIN backend/closing_operations.py, local, aucune clôture auto.
(function(){
function hash(s){let h=0x811c9dc5;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16).padStart(8,"0");}
function checklist(rows){const blockers=[];
 for(const r of rows||[]){if(r.statut==="Brouillon")blockers.push({id:r.id,type:"brouillon"});
  if(Number(r.debitCents||0)!==Number(r.creditCents||0))blockers.push({id:r.id,type:"desequilibre"});
  if(r.pieceRequise&&!r.piece)blockers.push({id:r.id,type:"piece-manquante"});}
 return{prete:blockers.length===0,blockers,writePerformed:false};}
function preview(rows,periode){const c=checklist(rows);return{periode,prete:c.prete,blockers:c.blockers.length,
 empreinte:hash(periode+"|"+JSON.stringify(rows||[])),writePerformed:false};}
function guard(previousClosed,periode){return{autorise:!previousClosed||previousClosed<periode,
 raison:previousClosed&&previousClosed>=periode?"periode-precedente-non-cloturee":"ok"};}
function build(entries){const rows=(entries||[]).filter(e=>!["Annulé","Rejeté"].includes((e.record||{}).Statut));
 const brouillons=rows.filter(e=>(e.record||{}).Statut==="Brouillon").length;
 return{saisies:rows.length,brouillons,controles:3,auto:0,
 mention:"Closing copié/adapté de DIAVIFIN : checklist bloqueurs, empreinte d'aperçu déterministe, garde période précédente, annexe préparée, aucune clôture automatique, verrou serveur à prouver."};}
const api={checklist,preview,guard,build};if(typeof window!=="undefined")window.DIAVICIN_CLOSINGOPS=api;if(typeof module!=="undefined")module.exports=api;})();
