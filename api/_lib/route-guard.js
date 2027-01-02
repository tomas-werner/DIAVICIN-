// Enforcement routes serveur DIAVICIN (lot 239) — fail-closed.
// Registre unique méthode/action/produit ; seules health/gates/me sont publiques
// en lecture d'état (aucune donnée métier, aucun secret exposé).
import {decideAccess} from './abac.js';
export const ROUTES={
  'GET /api/health':{public:true},
  'GET /api/gates':{public:true},
  'GET /api/auth/me':{public:true},
  'POST /api/auth/login':{public:true},
  'POST /api/auth/recover':{public:true},
  'POST /api/auth/recovery-codes':{action:'read',product:'business'},
  'GET /api/auth/sessions':{action:'read',product:'business'},
  'POST /api/auth/sessions':{action:'read',product:'business'},
  'POST /api/auth/logout':{action:'read',product:'business'},
  'GET /api/ops03':{action:'read',product:'business'},
  'POST /api/ops03':{action:'create',product:'business'},
  'GET /api/hr-dossiers':{action:'read',product:'business'},
  'GET /api/saas':{action:'read',product:'saas'},
  'POST /api/saas':{action:'create',product:'saas'},
  'GET /api/portal':{action:'read',product:'portal'},
  'POST /api/portal':{action:'create',product:'portal'},
  'GET /api/specialized-proposals':{action:'read',product:'business'},
  'POST /api/specialized-proposals':{action:'create',product:'business'},
  'GET /api/specialized-read':{action:'read',product:'business'},
  'GET /api/finance-read':{action:'read',product:'business'},
  'GET /api/operations':{action:'read',product:'business'},
  'POST /api/operations':{action:'create',product:'business'},
  'GET /api/records':{action:'read',product:'business'},
  'POST /api/records':{action:'create',product:'business'},
  'PATCH /api/records':{action:'update',product:'business'},
  'DELETE /api/records':{action:'delete',product:'business'},
  'POST /api/cloudinary/sign':{action:'create',product:'business'},
};
export function guardRoute(user,method,path,resource={},policy={}){
  const route=ROUTES[`${method} ${path}`];
  if(!route)return{allowed:false,reason:'route_inconnue',status:404,writePerformed:false};
  if(route.public)return{allowed:true,reason:'route_publique_etat',status:200,writePerformed:false};
  if(resource.product!==undefined&&resource.product!==route.product)return {allowed:false,reason:'produit_refuse',status:403,writePerformed:false};
  const decision=decideAccess(user,route.action,{...resource,product:route.product},policy);
  return{...decision,status:decision.allowed?200:!user?401:403};
}
