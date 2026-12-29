import {authConfigured,configuredUsers,verifyPassword,signSession,sessionCookie,ROLES} from '../_lib/auth.js';
const attempts=new Map();
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  if(!authConfigured())return res.status(503).json({ok:false,error:'auth_non_configuree',detail:'Variables DIAVICIN_SESSION_SECRET et compte admin à fournir en saisie sécurisée / env chiffrée.'});
  const email=String(req.body?.email||'').toLowerCase().trim(),password=String(req.body?.password||'');
  const key=email+'|'+(req.headers['x-forwarded-for']||'');const now=Date.now();
  const list=(attempts.get(key)||[]).filter(t=>now-t<15*60*1000);
  if(list.length>=8)return res.status(429).json({ok:false,error:'trop_de_tentatives'});
  const user=configuredUsers().find(u=>u.email===email);
  if(!user||!verifyPassword(password,user.passwordHash)){list.push(now);attempts.set(key,list);return res.status(401).json({ok:false,error:'identifiants_invalides'});}
  attempts.delete(key);
  res.setHeader('Set-Cookie',sessionCookie(signSession(user)));
  return res.status(200).json({ok:true,user:{email:user.email,name:user.name,role:user.role,company:user.company,permissions:ROLES[user.role].perms}});
}
