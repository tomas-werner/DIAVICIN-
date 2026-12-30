// Produits distincts DIAVICIN (lot 244) — Business / SaaS / Portails, fail-closed.
export const PRODUCTS={
 business:{accounts:'tenant_users',journal:'business_audit',interface:'erp'},
 saas:{accounts:'saas_operators',journal:'saas_audit',interface:'saas_admin'},
 portal:{accounts:'external_users',journal:'portal_audit',interface:'portal'}};
export function productScope(product,accountProduct){
 const p=PRODUCTS[product];
 if(!p)return{allowed:false,reason:'produit_inconnu',writePerformed:false};
 if(accountProduct!==product)return{allowed:false,reason:'croisement_produits_refuse',writePerformed:false};
 return{allowed:true,...p,writePerformed:false};
}
