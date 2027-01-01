import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {saasStore} from './_lib/saas-store.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method))return res.status(405).json({ok:false,error:'methode'});
 const user=await requirePerm(req,res,req.method==='GET'?'read':'create');if(!user)return;
 if(user.product!=='saas'||!guardRoute(user,req.method,'/api/saas').allowed||user.role!=='admin'||req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'saas_refuse'});
 if(process.env.DIAVICIN_SAAS_PREVIEW_ENABLED!=='1')return res.status(503).json({ok:false,error:'saas_non_active'});
 const r=await withDb(process.env,c=>saasStore(c,user,req.query?.view,req.method==='GET'?'list':req.body?.action,req.body??{}),{user,product:'saas'});
 return r.ok?res.status(req.method==='GET'?200:201).json({ok:true,...r.result,durable:true}):res.status(r.status||503).json({ok:false,error:r.error});
}
