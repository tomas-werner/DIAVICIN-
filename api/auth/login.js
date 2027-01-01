import crypto from 'node:crypto';
import {authConfigured,configuredUsers,verifyPassword,signSession,verifiedSession,sessionCookie,ROLES,requiresMfa,sameOriginMutation} from '../_lib/auth.js';
import {verifyTotp,validTotpSecret,totp} from '../_lib/mfa.js';
import {durableRequired,sessionTransaction,admitAttempt,registerSession} from '../_lib/session-store.js';
// Limiteur local borné, pas une garantie distribuée. P0 reste ouvert.
const attempts=new Map(),usedTotp=new Map(),WINDOW=15*60*1000,MAX=2048;
const dummyHash='scrypt$'+'0'.repeat(32)+'$'+'0'.repeat(128);
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  if(!sameOriginMutation(req))return res.status(403).json({ok:false,error:'origine_refusee'});
  if(!authConfigured())return res.status(503).json({ok:false,error:'auth_non_configuree'});
  const email=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():'';
  const password=req.body?.password,now=Date.now();
  if(!email||email.length>254||typeof password!=='string'||Buffer.byteLength(password)>1024)return res.status(400).json({ok:false,error:'identifiants_invalides'});
  for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);
  for(const [k,v] of usedTotp)if(v<=now)usedTotp.delete(k);
  // Clé par identité : un en-tête IP falsifié ne réinitialise pas le compteur.
  const key=crypto.createHash('sha256').update(email).digest('hex');
  const entry=attempts.get(key)||{count:0,until:now+WINDOW};
  if(entry.count>=8||(!attempts.has(key)&&attempts.size>=MAX))return res.status(429).json({ok:false,error:'trop_de_tentatives'});
  const fail=(status,error)=>{entry.count++;attempts.set(key,entry);return res.status(status).json({ok:false,error});};
  const user=configuredUsers().find(u=>u.email===email);
  const durable=durableRequired(process.env);
  if(durable&&user){
    const r=await sessionTransaction(process.env,user,c=>admitAttempt(c,user));
    if(!r.ok)return res.status(r.status||503).json({ok:false,error:r.error});
    if(!r.result)return res.status(429).json({ok:false,error:'trop_de_tentatives'});
  }
  const valid=verifyPassword(password,user?.passwordHash||dummyHash);
  if(!user||!valid)return fail(401,'identifiants_invalides');
  let mfaVerified=false,step=null;
  if(requiresMfa(user)){
    if(!validTotpSecret(user.totpSecret))return fail(503,'mfa_non_configuree');
    const code=typeof req.body?.totp==='string'?req.body.totp:'';
    const used=crypto.createHash('sha256').update(key+'|'+code).digest('hex');
    if(!verifyTotp(user.totpSecret,code,now)||usedTotp.has(used)||usedTotp.size>=MAX)return fail(401,'code_mfa_invalide');
    usedTotp.set(used,now+90000);mfaVerified=true;
    for(const w of [-1,0,1])if(totp(user.totpSecret,now+w*30000)===code)step=Math.floor(now/30000)+w;
  }
  attempts.delete(key);
  const token=signSession(user,process.env,now,{mfaVerified});
  if(durable){
   const payload=verifiedSession(token,process.env,now)?.payload;
   const r=await sessionTransaction(process.env,user,c=>registerSession(c,user,payload,step));
   if(!r.ok)return res.status(r.status||503).json({ok:false,error:r.error});
  }
  res.setHeader('Set-Cookie',sessionCookie(token));
  return res.status(200).json({ok:true,user:{email:user.email,name:user.name,role:user.role,company:user.company,mfa:mfaVerified,permissions:ROLES[user.role].perms}});
}
