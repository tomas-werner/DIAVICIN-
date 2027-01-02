import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {operation} from './_lib/modules/index.js';

export function operationsHandler({authorize=requirePerm,connect,env=process.env}={}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const read=req.method==='GET';
  if(!read&&req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  const u=await authorize(req,res,read?'read':'create');
  if(!u)return;
  if(!guardRoute(u,req.method,'/api/operations').allowed||u.product!=='business'
     ||req.headers?.['x-diavicin-expected-identity']!==u.companyId+'|'+u.userId)
    return res.status(403).json({ok:false,error:'identite_refusee'});
  if(env.DIAVICIN_OPERATIONS_PREVIEW_ENABLED!=='1'||env.VERCEL_ENV!=='preview')
    return res.status(503).json({ok:false,error:'operations_non_activees'});
  const input=read?req.query:req.body;
  if(!read&&(!input||!['approve','reject','propose','acknowledge'].includes(input.action)))
    return res.status(422).json({ok:false,error:'action_invalide'});
  const r=await withDb(env,c=>operation(c,u,req.query?.kind,read?'list':input.action,input),{user:u,connect});
  return r.ok?res.status(200).json({ok:true,durable:true,...r.result}):res.status(r.status||503).json({ok:false,error:r.error});
 };
}
export default operationsHandler();
