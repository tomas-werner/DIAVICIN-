import crypto from 'node:crypto';import {requirePerm} from '../_lib/auth.js';
import {validateUpload} from '../_lib/cloudinary-policy.js';
import {guardRoute} from '../_lib/route-guard.js';
// Signature upload Cloudinary — fail-closed sans clés env chiffrées. Le secret ne sort jamais.
export function cloudinaryConfigured(env=process.env){return Boolean(env.CLOUDINARY_CLOUD_NAME&&env.CLOUDINARY_API_KEY&&env.CLOUDINARY_API_SECRET);}
export function signUpload(params,env=process.env){
  const toSign=Object.keys(params).sort().map(k=>`${k}=${params[k]}`).join('&');
  return crypto.createHash('sha1').update(toSign+env.CLOUDINARY_API_SECRET).digest('hex');
}
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  const user=requirePerm(req,res,'create');if(!user)return;
  const guard=guardRoute(user,'POST','/api/cloudinary/sign',{company:user.company,product:req.body?.product});
  if(!guard.allowed)return res.status(guard.status).json({ok:false,error:guard.reason});
  const policy=validateUpload({module:req.body?.module,company:user.company,filename:req.body?.filename,sizeBytes:req.body?.sizeBytes,sha256:req.body?.sha256});
  if(!policy.allowed)return res.status(422).json({ok:false,error:policy.reason,quarantine:true,ocrStatus:'a_verifier'});
  if(!cloudinaryConfigured())return res.status(503).json({ok:false,error:'cloudinary_non_configure',detail:'Clés Cloudinary FREE en saisie sécurisée / env chiffrées.',policy});
  const timestamp=Math.floor(Date.now()/1000);
  const folder=policy.folder;
  const params={folder,timestamp};
  return res.status(200).json({ok:true,cloudName:process.env.CLOUDINARY_CLOUD_NAME,apiKey:process.env.CLOUDINARY_API_KEY,timestamp,folder,signature:signUpload(params),by:user.email,policy});
}
