import crypto from 'node:crypto';
// Auth DIAVICIN — fail-closed : sans variables d'environnement, aucune session.
// Secrets uniquement en env chiffrées Vercel. Format hash : scrypt$<sel hex>$<hash hex>
export const ROLES = {
  admin:{label:'Administrateur',perms:['read','create','update','delete','submit','approve','reject','admin','export']},
  reviewer:{label:'Contrôleur',perms:['read','create','update','submit','approve','reject','export']},
  editor:{label:'Éditeur',perms:['read','create','update','submit','export']},
  viewer:{label:'Viewer',perms:['read','export']},
};
export const can=(role,perm)=>Boolean(ROLES[role]?.perms.includes(perm));
export function hashPassword(password,salt=crypto.randomBytes(16).toString('hex')){
  return `scrypt$${salt}$${crypto.scryptSync(String(password),Buffer.from(salt,'hex'),64).toString('hex')}`;
}
export function verifyPassword(password,stored){
  const p=String(stored||'').split('$'); if(p.length!==3||p[0]!=='scrypt')return false;
  const got=crypto.scryptSync(String(password),Buffer.from(p[1],'hex'),64);
  const want=Buffer.from(p[2],'hex');
  return want.length===got.length&&crypto.timingSafeEqual(want,got);
}
export function configuredUsers(env=process.env){
  const users=[];
  if(env.DIAVICIN_ADMIN_EMAIL&&env.DIAVICIN_ADMIN_PASSWORD_HASH)
    users.push({email:env.DIAVICIN_ADMIN_EMAIL.toLowerCase(),name:'Administrateur DIAVICIN',role:'admin',passwordHash:env.DIAVICIN_ADMIN_PASSWORD_HASH,company:env.DIAVICIN_COMPANY||'DIAVICIN principal — sans données'});
  try{for(const u of JSON.parse(env.DIAVICIN_USERS_JSON||'[]'))
    if(u.email&&u.passwordHash&&ROLES[u.role])users.push({email:String(u.email).toLowerCase(),name:u.name||u.email,role:u.role,passwordHash:u.passwordHash,company:u.company||'DIAVICIN principal — sans données'});}catch{}
  return users;
}
export const authConfigured=(env=process.env)=>Boolean(env.DIAVICIN_SESSION_SECRET&&configuredUsers(env).length);
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
export function signSession(user,env=process.env,now=Date.now()){
  if(!env.DIAVICIN_SESSION_SECRET)throw new Error('session_secret_absent');
  const payload={sub:user.email,name:user.name,role:user.role,company:user.company,companyId:user.companyId||null,product:user.product||'business',iat:now,exp:now+8*3600*1000};
  const body=b64(payload);
  const sig=crypto.createHmac('sha256',env.DIAVICIN_SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}
export function verifySession(token,env=process.env,now=Date.now()){
  if(!token||!env.DIAVICIN_SESSION_SECRET)return null;
  const [body,sig]=String(token).split('.'); if(!body||!sig)return null;
  const want=crypto.createHmac('sha256',env.DIAVICIN_SESSION_SECRET).update(body).digest('base64url');
  const a=Buffer.from(sig),b=Buffer.from(want);
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;
  try{const p=JSON.parse(Buffer.from(body,'base64url').toString());
    const revokedBefore=Number(env.DIAVICIN_SESSION_REVOKED_BEFORE||0);if(revokedBefore&&(!Number.isFinite(p.iat)||p.iat<revokedBefore))return null;
    return p.exp>now&&ROLES[p.role]?{email:p.sub,name:p.name,role:p.role,company:p.company,companyId:p.companyId||null,product:p.product||'business',permissions:ROLES[p.role].perms}:null;}catch{return null;}
}
export function sessionFromRequest(req,env=process.env){
  const cookie=req.headers?.cookie||'';
  const m=cookie.match(/(?:^|;\s*)diavicin_session=([^;]+)/);
  return verifySession(m?decodeURIComponent(m[1]):null,env);
}
export const sessionCookie=token=>`diavicin_session=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`;
export const clearCookie='diavicin_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';
export function requirePerm(req,res,perm){
  const user=sessionFromRequest(req);
  if(!user){res.status(401).json({ok:false,error:'authentification_requise'});return null;}
  if(!can(user.role,perm)){res.status(403).json({ok:false,error:'permission_refusee',perm});return null;}
  return user;
}
