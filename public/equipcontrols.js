// DIAVICIN lot 228 — contrôles réglementaires équipements, périodicité paramétrée société, production NO-GO.
(function(){
const ROWS=[
 {element:"Équipement",regle:"Ascenseur, groupe, pompe, VMC, incendie rattaché à la résidence",garde:"Identifiant et localisation requis",preuve:"Registre équipements"},
 {element:"Périodicité",regle:"Délai seulement paramétré et sourcé par la société",garde:"Périodicité absente = échéance nd, jamais inventée",preuve:"Paramètre versionné"},
 {element:"Échéance",regle:"Dernier contrôle plus périodicité saisie, retard calculé",garde:"Aucune conformité déclarée automatiquement",preuve:"Planning de contrôles"},
 {element:"Rapport",regle:"Rapport versionné et réserves classées par gravité",garde:"Réserve critique bloquante avant remise en service préparée",preuve:"Rapport GED"},
 {element:"Validation",regle:"Validateur distinct du contrôleur et du gestionnaire",garde:"Aucune alerte ni commande automatique",preuve:"Journal de validation"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const day=v=>{const t=Date.parse(v+"T00:00:00Z");return Number.isNaN(t)?null:t;};
const iso=t=>new Date(t).toISOString().slice(0,10);
function assess(s){s=s||{};const reasons=[];
 if(!txt(s.equipmentId)||!txt(s.location))reasons.push("équipement et localisation requis");
 const last=day(s.lastControlDate),asOf=day(s.asOf);
 if(last===null||asOf===null)reasons.push("dernier contrôle et date d'arrêté requis");
 const periodOk=Number.isInteger(s.periodDays)&&s.periodDays>0&&txt(s.periodSource);
 let nextDue=null,overdueDays=null,status="nd";
 if(periodOk&&last!==null&&asOf!==null){const due=last+s.periodDays*86400000;nextDue=iso(due);overdueDays=Math.max(0,Math.round((asOf-due)/86400000));status=overdueDays>0?"en retard":"à jour préparé";}
 else if(!periodOk)reasons.push("périodicité paramétrée et sourcée requise, échéance nd");
 const reserves=Array.isArray(s.reserves)?s.reserves:[];
 const critical=reserves.filter(r=>r&&r.severity==="critique"&&r.closed!==true).length;
 if(critical>0)reasons.push("réserve critique ouverte bloquante");
 if(!txt(s.reportVersion))reasons.push("rapport versionné requis");
 if(!txt(s.controller)||!txt(s.validator)||s.controller===s.validator)reasons.push("validateur distinct requis");
 return{readyForReview:reasons.length===0,reasons,nextDue,overdueDays,status,criticalOpen:critical,complianceDeclared:0,alertsSent:0,ordersPlaced:0,writePerformed:false,mention:"Préparation seulement, aucune conformité, alerte, commande ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Contrôles équipements avec périodicité paramétrée société, réserves bloquantes et validation distincte, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_EQUIPCONTROLS=api;if(typeof module!=="undefined")module.exports=api;
})();
