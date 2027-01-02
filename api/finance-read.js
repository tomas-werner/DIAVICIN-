import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {financeReader,financeRead} from './_lib/finance-read.js';
export function financeReadHandler({authorize=requirePerm,connect,env=process.env}={}){
 return async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({ok:false,error:'methode'});
 const user=await authorize(req,res,'read');if(!user)return;
 if(!guardRoute(user,'GET','/api/finance-read').allowed||!financeReader(user))return res.status(403).json({ok:false,error:'lecture_finance_refusee'});
 if(req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'session_modifiee'});
 if(env.DIAVICIN_FINANCE_READ_PREVIEW_ENABLED!=='1')return res.status(503).json({ok:false,error:'lecture_finance_non_activee'});
 const result=await withDb(env,client=>financeRead(client,user,req.query),{user,connect});
 return result.ok?res.status(200).json({ok:true,...result.result,durable:true}):res.status(result.status||503).json({ok:false,error:result.error});
 };
}
export default financeReadHandler();
