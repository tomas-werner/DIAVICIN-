// DIAVICIN lot 227 — recouvrement et contentieux créances, décision humaine, production NO-GO.
(function(){
const ROWS=[
 {element:"Créance",regle:"Origine VEFA, locatif ou charges, montant et paiements en centimes exacts",garde:"Reste dû calculé, jamais saisi librement",preuve:"Dossier créance"},
 {element:"Ancienneté",regle:"Échéance et date d'arrêté saisies, retard en jours calculé",garde:"Aucune pénalité sans paramètre société sourcé",preuve:"Balance âgée préparée"},
 {element:"Relances",regle:"Canal, date et consentement tracés pour chaque relance",garde:"Aucune relance automatique ni sans consentement",preuve:"Journal de relances"},
 {element:"Échéancier",regle:"Échéances négociées totalisant exactement le reste dû",garde:"Approbateur distinct du préparateur",preuve:"Plan approuvé"},
 {element:"Contentieux",regle:"Motif, seuil société paramétré et décideur distinct requis",garde:"Aucune procédure lancée automatiquement",preuve:"Décision motivée"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
const cents=v=>Number.isInteger(v)&&v>=0;
const day=v=>{const t=Date.parse(v+"T00:00:00Z");return Number.isNaN(t)?null:t;};
function assess(s){s=s||{};const reasons=[];
 if(!cents(s.dueCents)||!cents(s.paidCents)||s.paidCents>s.dueCents)reasons.push("montants en centimes incohérents");
 const remaining=cents(s.dueCents)&&cents(s.paidCents)?s.dueCents-s.paidCents:null;
 const due=day(s.dueDate),asOf=day(s.asOf);
 if(due===null||asOf===null)reasons.push("échéance et date d'arrêté requises");
 const overdueDays=due!==null&&asOf!==null?Math.max(0,Math.round((asOf-due)/86400000)):null;
 const reminders=Array.isArray(s.reminders)?s.reminders:[];
 const remindersValid=reminders.every(r=>r&&r.consent===true&&txt(r.channel)&&day(r.date)!==null);
 if(!remindersValid)reasons.push("relance sans consentement, canal ou date");
 const plan=Array.isArray(s.plan)?s.plan:[];
 const planTotal=plan.every(cents)?plan.reduce((a,b)=>a+b,0):null;
 const planBalanced=plan.length>0&&planTotal!==null&&remaining!==null&&planTotal===remaining;
 if(plan.length>0&&!planBalanced)reasons.push("échéancier non équilibré au reste dû");
 if(!txt(s.preparer)||!txt(s.approver)||s.preparer===s.approver)reasons.push("approbateur distinct requis");
 const lit=s.litigation||{};
 let litigationReady=false;
 if(lit.requested===true){
  if(!txt(lit.reason))reasons.push("motif contentieux requis");
  if(!Number.isInteger(lit.minOverdueDays)||lit.minOverdueDays<0)reasons.push("seuil contentieux société paramétré requis");
  if(!txt(lit.decider)||lit.decider===s.preparer)reasons.push("décideur contentieux distinct requis");
  if(reminders.length===0)reasons.push("relance consentie préalable requise");
  litigationReady=reasons.length===0&&overdueDays!==null&&overdueDays>=lit.minOverdueDays&&remaining>0;
 }
 return{readyForPlanApproval:reasons.length===0&&planBalanced&&remaining>0,litigationReady,reasons,remainingCents:remaining,overdueDays,planTotalCents:planTotal,remindersSent:0,penaltiesApplied:0,proceedingsStarted:0,writePerformed:false,mention:"Préparation seulement, aucune relance, pénalité, procédure ou écriture automatique."};}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Recouvrement et contentieux préparés avec consentement, échéancier équilibré et décision humaine motivée, production NO-GO."}}
const api={ROWS,build,assess};if(typeof window!=="undefined")window.DIAVICIN_RECOVERYCDC=api;if(typeof module!=="undefined")module.exports=api;
})();
