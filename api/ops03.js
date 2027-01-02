import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {ops03Store} from './_lib/ops03-store.js';
export function ops03Handler({authorize=requirePerm,connect,env=process.env}={}){
 return async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method))return res.status(405).json({ok:false,error:'methode'});
 const user=await authorize(req,res,req.method==='GET'?'read':'create');if(!user)return;
 if(user.product!=='business'||!guardRoute(user,req.method,'/api/ops03').allowed||req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'operation_refusee'});
 if(env.DIAVICIN_OPS03_PREVIEW_ENABLED!=='1')return res.status(503).json({ok:false,error:'operation_non_activee'});
 const r=await withDb(env,c=>ops03Store(c,user,req.query?.kind,req.method==='GET'?'list':req.body?.action,req.body??{}),{user,connect});
 return r.ok?res.status(req.method==='GET'?200:201).json({ok:true,...r.result,durable:true}):res.status(r.status||503).json({ok:false,error:r.error});
 };
}
export default ops03Handler();
