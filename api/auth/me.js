import {authConfigured,sessionFromRequest} from '../_lib/auth.js';
export default function handler(req,res){res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.status(405).json({ok:false,error:'methode'});
  const user=sessionFromRequest(req);
  return res.status(200).json({ok:true,authConfigured:authConfigured(),user,production_authorized:false});}
