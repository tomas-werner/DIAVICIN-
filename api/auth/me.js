import {authConfigured,activeSession} from '../_lib/auth.js';
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({ok:false,error:'methode'});
 const active=await activeSession(req);
 if(!active.ok&&active.status!==401)return res.status(active.status||503).json({ok:false,error:active.error});
 return res.status(200).json({ok:true,authConfigured:authConfigured(),user:active.user??null,production_authorized:false});}
