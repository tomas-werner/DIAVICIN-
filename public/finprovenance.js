// DIAVICIN lot 219 — patterns finance réécrits et adaptés Maroc/immobilier, aucune copie du pack externe, production NO-GO.
(function(){
const STATUSES=["fait_source","derive","hypothese","non_resolu"];
const ROWS=[
 {element:"Fait sourcé",regle:"Pièce, date, période, unité et périmètre société/programme/TF",garde:"Aucun montant sans origine",preuve:"GED + référence"},
 {element:"Valeur dérivée",regle:"Formule lisible, entrées nommées, substitution affichée",garde:"Aucune valeur collée sur une formule",preuve:"Tableau de justification"},
 {element:"Hypothèse",regle:"Version, propriétaire, approbateur distinct, date d'effet",garde:"Jamais modifiée silencieusement",preuve:"Registre versionné"},
 {element:"Non résolu",regle:"Écart explicite avec responsable et échéance",garde:"Bloque l'usage décisionnel",preuve:"File d'exceptions"},
 {element:"Contexte Maroc",regle:"CGNC, TVA/IS/IR et VEFA/séquestre seulement paramétrés et sourcés",garde:"Aucun taux réglementaire inventé",preuve:"Paramètre société validé"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
function evaluate(entries){
 const list=Array.isArray(entries)?entries:[];const reasons=[];const counts={fait_source:0,derive:0,hypothese:0,non_resolu:0};
 if(!list.length)reasons.push("aucun chiffre à qualifier");
 list.forEach((e,i)=>{const n="ligne "+(i+1)+" : ";
  if(!txt(e&&e.label))reasons.push(n+"libellé manquant");
  if(!Number.isInteger(e&&e.amountCents))reasons.push(n+"montant en centimes entiers requis");
  if(!STATUSES.includes(e&&e.status)){reasons.push(n+"statut de preuve invalide");return}
  counts[e.status]++;
  if(!txt(e.source)||!txt(e.date)||!txt(e.period)||!txt(e.unit)||!txt(e.scope))reasons.push(n+"source/date/période/unité/périmètre incomplets");
  if(e.status==="fait_source"&&!txt(e.documentRef))reasons.push(n+"référence de pièce manquante");
  if(e.status==="derive"&&(!txt(e.formula)||!Array.isArray(e.inputs)||!e.inputs.length))reasons.push(n+"formule et entrées requises");
  if(e.status==="hypothese"&&(!txt(e.version)||!txt(e.owner)||!txt(e.approver)||e.owner===e.approver))reasons.push(n+"hypothèse versionnée et approbation distincte requises");
  if(e.status==="non_resolu"&&(!txt(e.owner)||!txt(e.dueDate)))reasons.push(n+"responsable et échéance requis pour le non-résolu");
 });
 return{ready:reasons.length===0&&counts.non_resolu===0,reasons,counts,decided:0,writePerformed:false};
}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Chaque chiffre est qualifié fait sourcé, dérivé, hypothèse ou non résolu ; aucun plug caché, aucune hypothèse silencieuse, validation humaine, production NO-GO."}}
const api={STATUSES,ROWS,build,evaluate};if(typeof window!=="undefined")window.DIAVICIN_FINPROVENANCE=api;if(typeof module!=="undefined")module.exports=api;
})();
