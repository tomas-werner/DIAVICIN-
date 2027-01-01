import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {hrTestRead} from './_lib/hr-test-read.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({ok:false,error:'methode'});
 const user=await requirePerm(req,res,'read');if(!user)return;
 if(user.product!=='business'||!guardRoute(user,'GET','/api/hr-dossiers').allowed||req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'dossier_rh_refuse'});
 if(process.env.DIAVICIN_HR_DOSSIERS_PREVIEW_ENABLED!=='1')return res.status(503).json({ok:false,error:'dossiers_rh_non_actives'});
 const r=await withDb(process.env,c=>hrTestRead(c,user,req.query?.kind),{user});
 return r.ok?res.status(200).json({ok:true,...r.result,durable:true}):res.status(r.status||503).json({ok:false,error:r.error});
}
