// RBAC + ABAC serveur DIAVICIN (lot 235) — fail-closed, aucun seuil inventé.
// RBAC : rôle × permission. ABAC : produit, société/tenant, statut verrouillé,
// seuil d'approbation paramétré par la société, séparation des tâches.
import {can} from './auth.js';
export const PRODUCTS=['business','saas','portal'];
export const LOCKED_STATUSES=['Validé','Clôturé','Annulé'];
const PORTAL_ACTIONS=['read','create','submit'];
export function decideAccess(user,action,resource={},policy={}){
  const deny=reason=>({allowed:false,reason,action,writePerformed:false});
  if(!user||!user.role)return deny('authentification_requise');
  if(!can(user.role,action))return deny('permission_refusee');
  const product=resource.product||user.product||'business';
  if(!PRODUCTS.includes(product))return deny('produit_inconnu');
  // 3 produits distincts : SaaS Administration ≠ admin client, Portail cloisonné.
  if(product==='saas'&&!(user.role==='admin'&&user.product==='saas'))return deny('produit_saas_refuse');
  if(product==='portal'&&!PORTAL_ACTIONS.includes(action))return deny('produit_portail_refuse');
  if(user.product&&user.product!==product&&!(user.product==='business'&&product==='portal'))return deny('produit_refuse');
  // Tenant/société : toute ressource d'une autre société est refusée.
  if(resource.company&&resource.company!==user.company)return deny('societe_refusee');
  if(policy.requireCompanyId&&!user.companyId)return deny('tenant_non_prouve');
  if(resource.companyId&&user.companyId&&resource.companyId!==user.companyId)return deny('tenant_refuse');
  if(resource.companyId&&!user.companyId)return deny('tenant_non_prouve');
  // Statut verrouillé : plus de modification/suppression, lecture/export seuls.
  if(LOCKED_STATUSES.includes(resource.status)&&['update','delete'].includes(action))return deny('statut_verrouille');
  // Séparation des tâches sur approbation/rejet.
  if(['approve','reject'].includes(action)&&resource.createdBy&&user.email&&String(resource.createdBy).toLowerCase()===user.email.toLowerCase())return deny('separation_des_taches');
  // Seuil société : seulement s'il est paramétré (absent = aucun seuil inventé).
  const threshold=policy.approvalThresholdCents;
  const amount=resource.amountCents;
  if(action==='approve'&&Number.isFinite(threshold)&&Number.isFinite(amount)&&amount>threshold&&user.role!=='admin')return deny('seuil_approbation_depasse');
  return {allowed:true,reason:'autorise',action,product,writePerformed:false};
}
