import {requirePerm,can} from './_lib/auth.js';
import {TRANSITIONS} from './_lib/workflow.js';
import {validateRecord,transition,idempotencyKey,computeTtc} from './_lib/workflow.js';
import {decideAccess} from './_lib/abac.js';
// CRUD serveur DIAVICIN — fail-closed sans base : aucune écriture volatile présentée comme durable.
// Branchement Neon/Supabase dès DATABASE_URL fourni en env chiffrée (schéma db/schema.sql, RLS).
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const perm=req.method==='GET'?'read':req.method==='DELETE'?'delete':'create';
  const user=requirePerm(req,res,perm); if(!user)return;
  if(req.method==='POST'&&req.body?.action==='transition'){
    const permNeeded=TRANSITIONS[req.body.transition]?.perm;
    if(!permNeeded||!can(user.role,permNeeded))return res.status(403).json({ok:false,error:'permission_refusee',perm:permNeeded||null});
    const abac=decideAccess(user,permNeeded,req.body.record||{});
    if(!abac.allowed)return res.status(403).json({ok:false,error:abac.reason,perm:permNeeded});
    const r=transition(req.body.record||{},req.body.transition,user,req.body.reason);
    return res.status(r.ok?200:422).json(r);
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
