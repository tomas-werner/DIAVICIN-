import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {portalStore} from './_lib/portal-store.js';
export function portalHandler({authorize=requirePerm,connect,env=process.env}={}){
 return async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method))return res.status(405).json({ok:false,error:'methode'});
 const user=await authorize(req,res,req.method==='GET'?'read':'create');if(!user)return;
 if(user.product!=='portal'||!guardRoute(user,req.method,'/api/portal').allowed||req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'portail_refuse'});
 if(env.DIAVICIN_PORTAL_PREVIEW_ENABLED!=='1')return res.status(503).json({ok:false,error:'portail_non_active'});
 const r=await withDb(env,c=>portalStore(c,user,req.query?.view,req.method==='GET'?'list':req.body?.action,req.body??{}),{user,connect,product:'portal'});
 return r.ok?res.status(req.method==='GET'?200:201).json({ok:true,...r.result,durable:true}):res.status(r.status||503).json({ok:false,error:r.error});
 };
}
export default portalHandler();
