import {requirePerm,can} from './_lib/auth.js';
import {TRANSITIONS} from './_lib/workflow.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {listRecords,createRecord,transitionRecord,updateRecord} from './_lib/record-store.js';
// Précondition de contexte UI : ne jamais opérer avec un cookie d'une autre session.
export function expectedIdentityMatches(user,expected,{required=false}={}){
  return (!required&&expected===undefined)||typeof expected==='string'&&expected===user.companyId+'|'+user.userId;
}
// Écritures exclusivement PostgreSQL Preview après configuration et preuve P0 séparée.
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(!['GET','POST','PATCH','DELETE'].includes(req.method))return res.status(405).json({ok:false,error:'methode'});
  const perm=req.method==='GET'?'read':req.method==='DELETE'?'delete':req.method==='PATCH'?'update':'create';
  const user=await requirePerm(req,res,perm);if(!user)return;
  if(!expectedIdentityMatches(user,req.headers?.['x-diavicin-expected-identity'],{required:process.env.VERCEL_ENV==='preview'}))return res.status(403).json({ok:false,error:'session_modifiee'});
  const route=guardRoute(user,req.method,'/api/records',{company:req.body?.company,companyId:req.body?.companyId,product:req.body?.product});
  if(!route.allowed||user.product!=='business')return res.status(403).json({ok:false,error:route.allowed?'produit_refuse':route.reason});
  if(req.method==='DELETE')return res.status(405).json({ok:false,error:'suppression_physique_interdite'});
  const isTransition=req.method==='POST'&&req.body?.action==='transition';
  if(isTransition){
    const rule=Object.hasOwn(TRANSITIONS,req.body.transition)?TRANSITIONS[req.body.transition]:null;
    if(!rule||!can(user.role,rule.perm))return res.status(403).json({ok:false,error:'permission_refusee'});
  }else if(req.method==='POST'&&req.body?.action&&req.body.action!=='create')return res.status(422).json({ok:false,error:'action_inconnue'});
  const result=await withDb(process.env,client=>req.method==='GET'?listRecords(client,user,req.query):isTransition?transitionRecord(client,user,req.body):req.method==='PATCH'?updateRecord(client,user,req.body):createRecord(client,user,req.body),{user});
  return result.ok?res.status(req.method==='POST'&&!isTransition?201:200).json({ok:true,...result.result,durable:true}):res.status(result.status||503).json({ok:false,error:result.error});
}
