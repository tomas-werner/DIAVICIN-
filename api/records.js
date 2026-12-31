import {requirePerm,can} from './_lib/auth.js';
import {TRANSITIONS} from './_lib/workflow.js';
import {validateRecord,idempotencyKey,computeTtc} from './_lib/workflow.js';
import {decideAccess} from './_lib/abac.js';
import {guardRoute} from './_lib/route-guard.js';
// CRUD serveur DIAVICIN — fail-closed sans base : aucune écriture volatile présentée comme durable.
// Branchement Neon/Supabase dès DATABASE_URL fourni en env chiffrée (schéma db/schema.sql, RLS).
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(!['GET','POST','DELETE'].includes(req.method))return res.status(405).json({ok:false,error:'methode'});
  const perm=req.method==='GET'?'read':req.method==='DELETE'?'delete':'create';
  const user=requirePerm(req,res,perm); if(!user)return;
  const route=guardRoute(user,req.method,'/api/records',{company:req.body?.company,companyId:req.body?.companyId,product:req.body?.product});
  if(!route.allowed)return res.status(route.status).json({ok:false,error:route.reason});
  if(req.method==='POST'&&req.body?.action==='transition'){
    const permNeeded=Object.hasOwn(TRANSITIONS,req.body.transition)?TRANSITIONS[req.body.transition].perm:null;
    if(!permNeeded||!can(user.role,permNeeded))return res.status(403).json({ok:false,error:'permission_refusee',perm:permNeeded||null});
    // Ne jamais valider un état ou un créateur fourni par le client.
    return res.status(process.env.DATABASE_URL?501:503).json({ok:false,error:process.env.DATABASE_URL?'transition_durable_a_activer':'base_non_configuree'});
  }
  if(req.method==='POST'){
    const abac=decideAccess(user,'create',{company:req.body?.company,product:req.body?.product});
    if(!abac.allowed)return res.status(403).json({ok:false,error:abac.reason});
    const errors=validateRecord(req.body?.data||{});
    if(errors.length)return res.status(422).json({ok:false,errors});
    const data={...req.body.data};
    if(data['Montant HT']&&!data['Montant TTC'])data['Montant TTC']=computeTtc(data['Montant HT'],data['TVA %']);
    if(!process.env.DATABASE_URL)return res.status(503).json({ok:false,error:'base_non_configuree',
      detail:'DATABASE_URL Neon/Supabase à fournir en saisie sécurisée ; aucune donnée réelle écrite.',
      prepared:{module:req.body.module,form:req.body.form,data,idempotency_key:idempotencyKey(req.body.module,req.body.form,data),created_by:user.email,company:user.company}});
  }
  if(!process.env.DATABASE_URL)return res.status(503).json({ok:false,error:'base_non_configuree'});
  return res.status(501).json({ok:false,error:'branchement_base_en_cours'});
}
