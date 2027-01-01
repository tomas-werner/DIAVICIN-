import {verifiedRequest,sameOriginMutation} from '../_lib/auth.js';
import {manageOwnSessions,sessionTransaction} from '../_lib/session-store.js';
import {guardRoute} from '../_lib/route-guard.js';
export function createHandler({env=process.env,transaction=sessionTransaction}={}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(!['GET','POST'].includes(req.method))return res.status(405).json({ok:false,error:'methode'});
  if(!sameOriginMutation(req))return res.status(403).json({ok:false,error:'origine_refusee'});
  const v=verifiedRequest(req,env);
  if(!v)return res.status(401).json({ok:false,error:'authentification_requise'});
  if(v.user.product!=='business'||!guardRoute(v.user,req.method,'/api/auth/sessions').allowed||
     req.headers?.['x-diavicin-expected-identity']!==v.user.companyId+'|'+v.user.userId)return res.status(403).json({ok:false,error:'identite_refusee'});
  if(env.VERCEL_ENV!=='preview')return res.status(503).json({ok:false,error:'session_preview_non_autorisee'});
  const body=req.body;
  if(req.method==='POST'&&(!body||typeof body!=='object'||Array.isArray(body)||
    !['revoke_other','revoke_others'].includes(body.action)||
    Object.keys(body).some(k=>!['action','target'].includes(k))))return res.status(400).json({ok:false,error:'action_session_invalide'});
  const r=await transaction(env,v.user,c=>manageOwnSessions(c,v.user,v.payload,req.method==='GET'?'list':body.action,req.method==='GET'?null:body.target??null));
  return r.ok?res.status(200).json({ok:true,...r.result,durable:true}):res.status(r.status||503).json({ok:false,error:r.error});
 };
}
export default createHandler();
