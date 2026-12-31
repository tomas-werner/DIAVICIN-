import {clearCookie,sameOriginMutation} from '../_lib/auth.js';
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  if(!sameOriginMutation(req))return res.status(403).json({ok:false,error:'origine_refusee'});
  res.setHeader('Set-Cookie',clearCookie);
  // Suppression navigateur uniquement. Révocation individuelle durable : P0 ouvert.
  return res.status(200).json({ok:true});
}
