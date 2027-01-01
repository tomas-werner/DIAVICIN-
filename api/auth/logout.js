import {clearCookie,sameOriginMutation,verifiedRequest} from '../_lib/auth.js';
import {durableRequired,sessionTransaction,revokeSession} from '../_lib/session-store.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
 if(!sameOriginMutation(req))return res.status(403).json({ok:false,error:'origine_refusee'});
 const v=verifiedRequest(req);
 if(v&&durableRequired(process.env)){
  const r=await sessionTransaction(process.env,v.user,c=>revokeSession(c,v.user,v.payload));
  if(!r.ok)return res.status(r.status||503).json({ok:false,error:r.error});
 }
 res.setHeader('Set-Cookie',clearCookie);
 return res.status(200).json({ok:true});
}
