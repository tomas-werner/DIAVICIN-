// DIAVICIN lot 124 — seuils d'approbation paramétrés préparés, aucune approbation automatique.
(function(){function cents(v){const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0}
function build(entries,seuils){const levels=(seuils&&seuils.length?seuils:[100000,1000000]).map(cents).sort((a,b)=>a-b);
let aApprouver=0,niveau2=0,niveau3=0,autoValidation=0;
for(const e of entries||[]){const r=e.record||{};if(!['Soumis','En attente','À valider'].includes(r.Statut))continue;aApprouver++;
const c=Math.abs(cents(r['Montant TTC']??r.TTC));if(levels[1]!==undefined&&c>levels[1])niveau3++;else if(c>levels[0])niveau2++;
if(r.Créateur&&r.Responsable&&r.Créateur===r.Responsable)autoValidation++}
return{aApprouver,niveau2,niveau3,autoValidation,seuils:levels.length,auto:0,mention:'Seuils paramétrés par la société, niveaux proposés seulement : aucune approbation automatique, séparation des tâches à vérifier humainement.'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_THRESHOLDS=api;if(typeof module!=='undefined')module.exports=api;})();
