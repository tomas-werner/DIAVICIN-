import {authConfigured,configuredUsers,requiresMfa,verifyPassword,signSession,verifiedSession,sessionCookie,sameOriginMutation,ROLES} from '../_lib/auth.js';
import {sessionTransaction} from '../_lib/session-store.js';
import {admitRecoveryAttempt,recoveryIdentityHash,recoverSession,recordRecoveryEvent} from '../_lib/recovery-store.js';

const dummyHash='scrypt$'+'0'.repeat(32)+'$'+'0'.repeat(128);
const responseError='identifiants_ou_recuperation_invalides';
export function createHandler({env=process.env,transaction=sessionTransaction}={}){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  if(!sameOriginMutation(req))return res.status(403).json({ok:false,error:'origine_refusee'});
  if(!authConfigured(env))return res.status(503).json({ok:false,error:'auth_non_configuree'});
  const body=req.body;
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['email','password','code'].includes(k)))return res.status(400).json({ok:false,error:'requete_invalide'});
  const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
  const password=body.password,code=body.code;
  if(!email||email.length>254||typeof password!=='string'||Buffer.byteLength(password)>1024||typeof code!=='string'||code.length>64)return res.status(400).json({ok:false,error:'requete_invalide'});
  if(env.VERCEL_ENV!=='preview')return res.status(503).json({ok:false,error:'recuperation_preview_non_autorisee'});
  const users=configuredUsers(env),user=users.find(u=>u.email===email);
  const throttleUser=users.find(u=>u.companyId&&u.userId&&u.product==='business');
  if(!throttleUser)return res.status(503).json({ok:false,error:'recuperation_preview_non_autorisee'});
  let identityHash;try{identityHash=recoveryIdentityHash(email,env.DIAVICIN_SESSION_SECRET);}catch{return res.status(503).json({ok:false,error:'recuperation_preview_non_autorisee'});}
  const limited=await transaction(env,throttleUser,c=>admitRecoveryAttempt(c,identityHash),undefined,{extraTables:['auth_recovery_attempts']});
  if(!limited.ok)return res.status(limited.status||503).json({ok:false,error:'recuperation_indisponible'});
  if(limited.result!==true)return res.status(429).json({ok:false,error:'trop_de_tentatives'});
  const validPassword=verifyPassword(password,user?.passwordHash||dummyHash);
  if(!user||!validPassword||!requiresMfa(user)){
   if(user){const logged=await transaction(env,user,c=>recordRecoveryEvent(c,user,'mfa.recovery.denied'),undefined,{extraTables:['auth_security_events']});if(!logged.ok)return res.status(503).json({ok:false,error:'recuperation_indisponible'});}
   return res.status(401).json({ok:false,error:responseError});
  }
  const token=signSession(user,env,Date.now(),{mfaVerified:true});
  const payload=verifiedSession(token,env)?.payload;
  if(!payload)return res.status(503).json({ok:false,error:'recuperation_indisponible'});
  const result=await transaction(env,user,c=>recoverSession(c,user,payload,code),undefined,{extraTables:['auth_recovery_codes','auth_security_events']});
  if(!result.ok)return res.status(result.status||503).json({ok:false,error:'recuperation_indisponible'});
  if(result.result!==true)return res.status(401).json({ok:false,error:responseError});
  res.setHeader('Set-Cookie',sessionCookie(token));
  return res.status(200).json({ok:true,mfa:true,recovered:true,user:{email:user.email,name:user.name,role:user.role,company:user.company,mfa:true,permissions:ROLES[user.role].perms}});
 };
}
export default createHandler();
