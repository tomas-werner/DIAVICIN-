import {requirePerm} from './_lib/auth.js';
import {guardRoute} from './_lib/route-guard.js';
import {withDb} from './_lib/db.js';
import {proposalStore,proposalDefinitions} from './_lib/specialized-proposals.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method))return res.status(405).json({ok:false,error:'methode'});
 const user=await requirePerm(req,res,'read');if(!user)return;
 if(!guardRoute(user,req.method,'/api/specialized-proposals').allowed)return res.status(403).json({ok:false,error:'produit_refuse'});
 if(req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'session_modifiee'});
 if(process.env.DIAVICIN_SPECIAL_PROPOSALS_PREVIEW_ENABLED!=='1')return res.status(503).json({ok:false,error:'propositions_non_activees'});
 const kind=req.query?.kind,action=req.method==='GET'?'list':req.body?.action;
 if(typeof kind!=='string'||!Object.hasOwn(proposalDefinitions(),kind))return res.status(422).json({ok:false,error:'type_proposition_invalide'});
 const r=await withDb(process.env,c=>proposalStore(c,user,kind,action,req.method==='GET'?req.query:req.body),{user});
 return r.ok?res.status(action==='create'?201:200).json({ok:true,...r.result,durable:true}):res.status(r.status||503).json({ok:false,error:r.error});
}
