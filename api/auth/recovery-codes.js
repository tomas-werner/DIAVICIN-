import {authConfigured,configuredUsers,requiresMfa,verifyPassword,verifiedRequest,sameOriginMutation} from '../_lib/auth.js';
import {sessionTransaction,touchSession} from '../_lib/session-store.js';
import {recoveryCodes} from '../_lib/mfa.js';
import {replaceRecoveryCodes,recordRecoveryEvent} from '../_lib/recovery-store.js';
import {guardRoute} from '../_lib/route-guard.js';

export function createHandler({env=process.env,transaction=sessionTransaction}={}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  if(!sameOriginMutation(req))return res.status(403).json({ok:false,error:'origine_refusee'});
  if(!authConfigured(env))return res.status(503).json({ok:false,error:'auth_non_configuree'});
  const verified=verifiedRequest(req,env);
  if(!verified)return res.status(401).json({ok:false,error:'authentification_requise'});
  const {user,payload}=verified;
  if(user.product!=='business'||!user.mfa||!guardRoute(user,'POST','/api/auth/recovery-codes').allowed)return res.status(403).json({ok:false,error:'permission_refusee'});
  if(req.headers?.['x-diavicin-expected-identity']!==user.companyId+'|'+user.userId)return res.status(403).json({ok:false,error:'identite_refusee'});
  const body=req.body;
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>k!=='password')||typeof body.password!=='string'||Buffer.byteLength(body.password)>1024)return res.status(400).json({ok:false,error:'requete_invalide'});
  const configured=configuredUsers(env).find(u=>u.email===user.email&&u.companyId===user.companyId&&u.userId===user.userId&&u.product==='business');
  const check=await transaction(env,user,async c=>{
   if(!await touchSession(c,user,payload))return {ok:false,error:'session_revoquee_ou_inactive'};
   if(!configured||!requiresMfa(configured)||!verifyPassword(body.password,configured.passwordHash)){
    await recordRecoveryEvent(c,user,'mfa.recovery.denied');return {ok:false,error:'password_refuse'};
   }
   return {ok:true};
  },undefined,{extraTables:['auth_recovery_codes','auth_security_events']});
  if(!check.ok)return res.status(check.status||503).json({ok:false,error:'recuperation_indisponible'});
  if(!check.result.ok)return res.status(401).json({ok:false,error:'reauthentification_refusee'});
  const codes=recoveryCodes();
  const issued=await transaction(env,user,c=>replaceRecoveryCodes(c,user,codes),undefined,{extraTables:['auth_recovery_codes','auth_security_events']});
  if(!issued.ok)return res.status(issued.status||503).json({ok:false,error:'recuperation_indisponible'});
  return res.status(200).json({ok:true,codes,issued:issued.result.issued,shownOnce:true});
 };
}
export default createHandler();
