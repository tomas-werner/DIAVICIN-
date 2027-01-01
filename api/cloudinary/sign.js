import crypto from 'node:crypto';
import {requirePerm} from '../_lib/auth.js';
import {prepareUploadIntent} from '../_lib/cloudinary-policy.js';
import {guardRoute} from '../_lib/route-guard.js';
export function cloudinaryConfigured(env=process.env){return Boolean(env.CLOUDINARY_CLOUD_NAME&&env.CLOUDINARY_API_KEY&&env.CLOUDINARY_API_SECRET);}
export function signUpload(params,env=process.env){
  if(!cloudinaryConfigured(env))throw new Error('cloudinary_non_configure');
  const toSign=Object.keys(params).sort().map(k=>`${k}=${params[k]}`).join('&');
  return crypto.createHash('sha1').update(toSign+env.CLOUDINARY_API_SECRET).digest('hex');
}
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'methode'});
  const user=await requirePerm(req,res,'create');if(!user)return;
  const guard=guardRoute(user,'POST','/api/cloudinary/sign',{company:user.company,companyId:user.companyId,product:req.body?.product},{requireCompanyId:true});
  if(!guard.allowed||user.product!=='business')return res.status(403).json({ok:false,error:guard.allowed?'produit_refuse':guard.reason});
  if(!cloudinaryConfigured())return res.status(503).json({ok:false,error:'cloudinary_non_configure'});
  const intent=prepareUploadIntent({user,module:req.body?.module||'ged',filename:req.body?.filename,sizeBytes:req.body?.sizeBytes,sha256:req.body?.sha256,preset:process.env.CLOUDINARY_UPLOAD_PRESET});
  if(!intent.allowed)return res.status(intent.reason==='preset_signe_requis'?503:422).json({ok:false,error:intent.reason,quarantine:true});
  // Le hash, le format et la taille déclarés par le navigateur ne prouvent pas les octets.
  // Pas d'URL/signature/clé tant que preset, intent durable, authentification de livraison,
  // contrôle des octets, quarantaine, scan et rattachement tenant n'ont pas été prouvés.
  return res.status(503).json({ok:false,error:'ged_quarantaine_non_prouvee',signatureIssued:false,ocrStatus:'a_verifier'});
}
