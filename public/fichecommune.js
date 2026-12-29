// DIAVICIN lot 107 — fiche commune 9 blocs et statuts document financier (CDC §4.7, §6.1).
(function(){
const BLOCKS=[
 ["identite","Identité",["Référence","Libellé","Statut"]],
 ["responsabilite","Responsabilité",["Responsable"]],
 ["temps","Temps",["Date","Échéance"]],
 ["organisation","Organisation",["Société / dossier"]],
 ["tracabilite","Traçabilité",["Notes"]],
 ["documents","Documents",["Document joint"]],
 ["validation","Validation",["Statut","Priorité"]],
 ["finance","Finance",["Montant HT","TVA %","Montant TTC","Devise"]],
 ["technique","Technique",["Référence"]]];
const FINANCIAL_STATUSES=["Brouillon","Soumis","Approuvé","Comptabilisé","Partiellement réglé","Soldé","Annulé/contrepassé","Clôturé"];
const FINANCIAL_TRANSITIONS={
 "Brouillon":["Soumis","Annulé/contrepassé"],
 "Soumis":["Approuvé","Brouillon","Annulé/contrepassé"],
 "Approuvé":["Comptabilisé","Annulé/contrepassé"],
 "Comptabilisé":["Partiellement réglé","Soldé","Annulé/contrepassé","Clôturé"],
 "Partiellement réglé":["Soldé","Annulé/contrepassé"],
 "Soldé":["Clôturé"],
 "Annulé/contrepassé":[],
 "Clôturé":[]};
// Correspondance statuts workflow actuels -> statuts document financier CDC (lecture, aucune réécriture).
const WORKFLOW_TO_FINANCIAL={"Brouillon":"Brouillon","En cours":"Brouillon","En attente validation":"Soumis","Validé":"Approuvé","Rejeté":"Brouillon","Clôturé":"Clôturé","Annulé":"Annulé/contrepassé"};
function completeness(record){const r=record||{};const blocks=BLOCKS.map(([id,name,fields])=>{
  const filled=fields.filter(f=>String(r[f]??"").trim()!=="");
  return{id,name,fields,filled:filled.length,total:fields.length,complete:filled.length===fields.length};});
 const complete=blocks.filter(b=>b.complete).length;
 return{blocks,complete,total:BLOCKS.length,score:Math.round(complete/BLOCKS.length*100),
  missing:blocks.filter(b=>!b.complete).map(b=>b.name)};}
function canTransition(from,to){return (FINANCIAL_TRANSITIONS[from]||[]).includes(to);}
function build(entries){const rows=(entries||[]).filter(e=>e.record&&e.record.Statut!=="Annulé");
 const scores=rows.map(e=>completeness(e.record));
 const avg=scores.length?Math.round(scores.reduce((s,x)=>s+x.score,0)/scores.length):null;
 const byFinancial={};for(const e of rows){const f=WORKFLOW_TO_FINANCIAL[e.record.Statut]||"nd";byFinancial[f]=(byFinancial[f]||0)+1;}
 return{blocs:BLOCKS.length,statuts:FINANCIAL_STATUSES.length,saisies:rows.length,
  completudeMoyenne:avg,completes:scores.filter(x=>x.complete===x.total).length,
  comptabilises:byFinancial["Comptabilisé"]||0,auto:0,byFinancial,
  mention:"Fiche commune CDC 9 blocs contrôlée sur les saisies ; statuts financiers Brouillon→Soumis→Approuvé→Comptabilisé→Partiellement réglé→Soldé, Annulé/contrepassé jamais effacé, Clôturé réouverture permission spécifique. Aucune transition automatique, posting serveur à prouver."};}
const api={BLOCKS,FINANCIAL_STATUSES,FINANCIAL_TRANSITIONS,WORKFLOW_TO_FINANCIAL,completeness,canTransition,build};
if(typeof window!=="undefined")window.DIAVICIN_FICHECOMMUNE=api;if(typeof module!=="undefined")module.exports=api;})();
