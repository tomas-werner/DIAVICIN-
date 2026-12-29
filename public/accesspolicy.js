// DIAVICIN lot 113 — RBAC + ABAC local fail-closed (structure CDC, restant serveur).
(function(){
const ACTIONS=["read","create","update","submit","approve","post","export","admin"];
const RBAC={admin:ACTIONS.slice(),reviewer:["read","submit","approve","export"],editor:["read","create","update","submit","export"],viewer:["read"]};
function evaluate(user,action,res){
 user=user||{};res=res||{};
 if(!RBAC[user.role])return{ok:false,motif:"rôle inconnu — refus par défaut"};
 if(!RBAC[user.role].includes(action))return{ok:false,motif:"RBAC : action "+action+" interdite au rôle "+user.role};
 if(res.tenantId&&user.tenantId&&res.tenantId!==user.tenantId)return{ok:false,motif:"ABAC : autre tenant"};
 if(res.companyId&&user.companyId&&res.companyId!==user.companyId&&user.role!=="admin")return{ok:false,motif:"ABAC : autre société"};
 if(["update","submit","post"].includes(action)&&["cloture","comptabilise","annule"].includes(String(res.status||"").toLowerCase()))return{ok:false,motif:"ABAC : statut verrouillé "+res.status};
 if(action==="approve"&&res.creatorId&&user.id&&res.creatorId===user.id)return{ok:false,motif:"ABAC : séparation des tâches, créateur ne peut approuver"};
 if(action==="approve"&&typeof res.amountCents==="number"&&typeof user.approveLimitCents==="number"&&res.amountCents>user.approveLimitCents)return{ok:false,motif:"ABAC : montant au-dessus du seuil d'approbation du rôle"};
 if(user.product==="portails"&&res.ownerId&&user.id&&res.ownerId!==user.id)return{ok:false,motif:"ABAC portail : dossier d'un autre client"};
 if(user.product==="saas-admin"&&res.businessData)return{ok:false,motif:"ABAC SaaS : aucun accès automatique aux données métier des tenants"};
 return{ok:true,motif:"autorisé RBAC+ABAC (local, enforcement serveur restant)"};}
function build(){return{roles:Object.keys(RBAC).length,actions:ACTIONS.length,
 regles:Object.values(RBAC).reduce((n,r)=>n+r.length,0),auto:0,
 mention:"RBAC rôles × actions + ABAC tenant/société/statut/seuil/séparation des tâches/portail/SaaS, refus par défaut. Enforcement serveur Neon/RLS tenant A/B reste à prouver, production NO-GO."};}
const api={ACTIONS,RBAC,evaluate,build};
if(typeof window!=="undefined")window.DIAVICIN_ACCESSPOLICY=api;if(typeof module!=="undefined")module.exports=api;})();
