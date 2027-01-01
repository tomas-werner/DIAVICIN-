import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {domainConfig,specializedReader,specializedRead} from './_lib/specialized-read.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({ok:false,error:'methode'});
 const user=await requirePerm(req,res,'read');if(!user)return;
 const domain=req.query?.domain,d=domainConfig(domain);
 if(!guardRoute(user,'GET','/api/specialized-read').allowed||!specializedReader(user,domain))return res.status(403).json({ok:false,error:'lecture_specialisee_refusee'});
 if(req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'session_modifiee'});
 if(process.env[d.flag]!=='1')return res.status(503).json({ok:false,error:'lecture_specialisee_non_activee'});
 const result=await withDb(process.env,client=>specializedRead(client,user,req.query),{user});
 return result.ok?res.status(200).json({ok:true,...result.result,durable:true}):res.status(result.status||503).json({ok:false,error:result.error});
}
