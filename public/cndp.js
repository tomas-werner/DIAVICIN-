// DIAVICIN CNDP — registre traitements et demandes de droits, délais paramétrés, aucune donnée personnelle exposée.
(function(){
function build(entries,today,delaiJours){const now=today?new Date(today+'T00:00:00Z'):new Date();const delai=delaiJours||30;
 let traitements=0,demandes=0,enRetard=0;const rows=[];
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(/cndp|traitement|consentement/.test(s))traitements++;
 if(/droit|accès|acces|rectification|suppression/.test(s)&&!['Annulé','Rejeté','Clôturé','Validé'].includes(r.Statut)){demandes++;
  const age=r.Date?Math.floor((now-new Date(r.Date+'T00:00:00Z'))/86400000):null;
  const retard=age!==null&&age>delai;if(retard)enRetard++;
  rows.push({reference:r.Référence||'',libelle:r.Libellé||'',ageJours:age,delaiJours:delai,enRetard:retard})}}
return{traitements,demandes,enRetard,rows}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_CNDP=api;if(typeof module!=='undefined')module.exports=api;})();
