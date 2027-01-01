import crypto from 'node:crypto';
import {evaluateSession,SESSION_MAX_AGE_MS} from './session-policy.js';
export const ROLES = {
  admin:{label:'Administrateur',perms:['read','create','update','delete','submit','approve','reject','admin','export']},
  reviewer:{label:'Contrôleur',perms:['read','create','update','submit','approve','reject','export']},
  editor:{label:'Éditeur',perms:['read','create','update','submit','export']},
  viewer:{label:'Viewer',perms:['read','export']},
};
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const validUuid=v=>typeof v==='string'&&UUID.test(v);
const validHash=v=>typeof v==='string'&&/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/i.test(v);
const validSecret=env=>typeof env.DIAVICIN_SESSION_SECRET==='string'&&Buffer.byteLength(env.DIAVICIN_SESSION_SECRET)>=32;
export const can=(role,perm)=>Boolean(Object.hasOwn(ROLES,role)&&ROLES[role].perms.includes(perm));
export function hashPassword(password,salt=crypto.randomBytes(16).toString('hex')){
  if(!/^[a-f0-9]{32}$/i.test(salt))throw new Error('sel_invalide');
  return `scrypt$${salt}$${crypto.scryptSync(String(password),Buffer.from(salt,'hex'),64).toString('hex')}`;
}
export function verifyPassword(password,stored){
  if(typeof password!=='string'||Buffer.byteLength(password)>1024||!validHash(stored))return false;
  const [,salt,hash]=stored.split('$');
  try{return crypto.timingSafeEqual(Buffer.from(hash,'hex'),crypto.scryptSync(password,Buffer.from(salt,'hex'),64));}catch{return false;}
}
const normalizeEmail=v=>typeof v==='string'?v.trim().toLowerCase():'';
function normalizedUser(u){
  const email=normalizeEmail(u.email),product=u.product||'business';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!validHash(u.passwordHash)||!Object.hasOwn(ROLES,u.role)||!['business','saas','portal'].includes(product)||u.active===false)return null;
  if(u.companyId&&!validUuid(u.companyId)||u.userId&&!validUuid(u.userId))return null;
  return {email,name:String(u.name||email).slice(0,200),role:u.role,passwordHash:u.passwordHash,
    company:String(u.company||'DIAVICIN principal — sans données').slice(0,200),companyId:u.companyId?.toLowerCase()||null,userId:u.userId?.toLowerCase()||null,product,totpSecret:u.totpSecret||null};
}
export function configuredUsers(env=process.env){
  const raw=[];
  if(env.DIAVICIN_ADMIN_EMAIL&&env.DIAVICIN_ADMIN_PASSWORD_HASH)raw.push({email:env.DIAVICIN_ADMIN_EMAIL,name:'Administrateur DIAVICIN',role:'admin',passwordHash:env.DIAVICIN_ADMIN_PASSWORD_HASH,company:env.DIAVICIN_COMPANY,companyId:env.DIAVICIN_COMPANY_ID,userId:env.DIAVICIN_ADMIN_USER_ID,totpSecret:env.DIAVICIN_ADMIN_TOTP_SECRET});
  try{const users=JSON.parse(env.DIAVICIN_USERS_JSON||'[]');if(!Array.isArray(users))return [];raw.push(...users);}catch{return [];}
  const normalized=raw.filter(u=>u&&typeof u==='object').map(normalizedUser);
  const counts=new Map();
  for(const u of raw){const email=normalizeEmail(u?.email);counts.set(email,(counts.get(email)||0)+1);}
  return normalized.filter(u=>u&&counts.get(u.email)===1);
}
export const authConfigured=(env=process.env)=>Boolean(validSecret(env)&&configuredUsers(env).length);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const mac=(value,env)=>crypto.createHmac('sha256',env.DIAVICIN_SESSION_SECRET).update(value).digest('base64url');
const fingerprint=(u,env)=>mac(JSON.stringify(['identity-v2',u.email,u.role,u.company,u.companyId,u.userId,u.product,u.passwordHash,u.totpSecret]),env);
const publicUser=(u,mfa=false)=>({email:u.email,name:u.name,role:u.role,company:u.company,companyId:u.companyId,userId:u.userId,product:u.product,mfa,permissions:ROLES[u.role].perms});
export const requiresMfa=u=>u.role==='admin'||Boolean(u.totpSecret);
export function signSession(user,env=process.env,now=Date.now(),{mfaVerified=false}={}){
  if(!validSecret(env))throw new Error('session_secret_invalide');
  const current=configuredUsers(env).find(u=>u.email===normalizeEmail(user?.email));
  if(!current||requiresMfa(current)&&!mfaVerified)throw new Error('identite_ou_mfa_non_verifiee');
  const payload={sub:current.email,role:current.role,product:current.product,identity:fingerprint(current,env),mfa:mfaVerified,jti:crypto.randomUUID(),iat:now,exp:now+SESSION_MAX_AGE_MS};
  const body=b64(payload);return `${body}.${mac(body,env)}`;
}
export function verifiedSession(token,env=process.env,now=Date.now()){
  if(typeof token!=='string'||token.length>4096||!validSecret(env))return null;
  const parts=token.split('.');if(parts.length!==2||parts.some(s=>!/^[A-Za-z0-9_-]+$/.test(s)))return null;
  const [body,sig]=parts,want=mac(body,env),a=Buffer.from(sig),b=Buffer.from(want);
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;
  try{
    const p=JSON.parse(Buffer.from(body,'base64url').toString());
    const revokedBefore=Number(env.DIAVICIN_SESSION_REVOKED_BEFORE||0);
    if(!Number.isFinite(revokedBefore)||revokedBefore<0||!evaluateSession(p,{now,revokedBefore}).valid||!validUuid(p.jti))return null;
    const user=configuredUsers(env).find(u=>u.email===p.sub);
    if(!user||p.identity!==fingerprint(user,env)||p.role!==user.role||p.product!==user.product||requiresMfa(user)&&p.mfa!==true)return null;
    return {user:publicUser(user,p.mfa===true),payload:p};
  }catch{return null;}
}
export const verifySession=(token,env=process.env,now=Date.now())=>verifiedSession(token,env,now)?.user??null;
export function verifiedRequest(req,env=process.env){
  const cookie=req.headers?.cookie||'';
  if(typeof cookie!=='string')return null;
  const matches=[...cookie.matchAll(/(?:^|;\s*)diavicin_session=([^;]+)/g)];
  if(matches.length!==1)return null;
  try{return verifiedSession(decodeURIComponent(matches[0][1]),env);}catch{return null;}
}
export const sessionFromRequest=(req,env=process.env)=>verifiedRequest(req,env)?.user??null;
export async function activeSession(req,env=process.env){
 const verified=verifiedRequest(req,env);if(!verified)return {ok:false,status:401,error:'authentification_requise'};
 const {durableRequired,sessionTransaction,touchSession}=await import('./session-store.js');
 if(!durableRequired(env))return {ok:true,user:verified.user};
 const result=await sessionTransaction(env,verified.user,c=>touchSession(c,verified.user,verified.payload));
 return !result.ok?result:result.result===true?{ok:true,user:verified.user}:{ok:false,status:401,error:'session_revoquee_ou_inactive'};
}
export const sessionCookie=token=>`diavicin_session=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`;
export const clearCookie='diavicin_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';
export function sameOriginMutation(req){
  if(['GET','HEAD','OPTIONS'].includes(req.method))return true;
  const h=req.headers||{};
  if(h['sec-fetch-site']&&h['sec-fetch-site']!=='same-origin'&&h['sec-fetch-site']!=='none')return false;
  if(!h.origin)return true; // clients non navigateur : authentification et cookie strict exigés
  try{const origin=new URL(h.origin);return origin.protocol==='https:'&&origin.host===h.host&&origin.origin===h.origin;}catch{return false;}
}
export async function requirePerm(req,res,perm){
  if(!sameOriginMutation(req)){res.status(403).json({ok:false,error:'origine_refusee'});return null;}
  const active=await activeSession(req);
  if(!active.ok){res.status(active.status||503).json({ok:false,error:active.error});return null;}
  const user=active.user;
  if(!can(user.role,perm)){res.status(403).json({ok:false,error:'permission_refusee',perm});return null;}
  return user;
}
