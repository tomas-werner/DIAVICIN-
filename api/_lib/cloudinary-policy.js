import {randomUUID} from 'node:crypto';
import {validUuid} from './auth.js';
// Politique GED/Cloudinary DIAVICIN (lot 238) — préparée, fail-closed, aucun secret.
// Upload réel seulement après clés en saisie sécurisée + OCR validation humaine.
export const GED_ALLOWED_FORMATS=['pdf','jpg','jpeg','png','webp','tif','tiff'];
export const GED_MAX_BYTES=25*1024*1024;
const slug=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
export function validateUpload({module='ged',company='',filename='',sizeBytes=0,sha256=''}={}){
  const deny=reason=>({allowed:false,reason,writePerformed:false,ocrStatus:'a_verifier',quarantine:true});
  if(typeof filename!=='string'||filename.length>200||/[\/\\\u0000-\u001f]/.test(filename)||!filename.includes('.'))return deny('nom_fichier_refuse');
  const ext=filename.split('.').pop()?.toLowerCase();
  if(!GED_ALLOWED_FORMATS.includes(ext))return deny('format_refuse');
  if(!Number.isSafeInteger(sizeBytes)||sizeBytes<=0||sizeBytes>GED_MAX_BYTES)return deny('taille_refusee');
  if(!/^[a-f0-9]{64}$/.test(String(sha256)))return deny('sha256_requis');
  const folder='diavicin/'+(slug(company)||'societe')+'/'+(slug(module)||'ged');
  return {allowed:true,reason:'upload_a_signer',folder,format:ext,writePerformed:false,
    ocrStatus:'a_verifier',quarantine:true,humanValidationRequired:true};
}

// Plan non signé. UUID immuable au lieu du nom affiché de la société ; accès authentifié.
export function prepareUploadIntent({user,module,filename,sizeBytes,sha256,preset}={}){
  const deny=reason=>({allowed:false,reason,writePerformed:false,quarantine:true,ocrStatus:'a_verifier'});
  if(!user||user.product!=='business'||!validUuid(user.companyId)||!validUuid(user.userId))return deny('tenant_non_prouve');
  if(typeof module!=='string'||!/^[a-z][a-z0-9_-]{0,39}$/.test(module))return deny('module_refuse');
  if(typeof preset!=='string'||!/^[-a-zA-Z0-9_]{1,80}$/.test(preset))return deny('preset_signe_requis');
  const verdict=validateUpload({module,company:user.companyId,filename,sizeBytes,sha256});if(!verdict.allowed)return verdict;
  return {...verdict,expectedSha256:sha256,expectedBytes:sizeBytes,params:{public_id:'diavicin/'+user.companyId+'/'+module+'/'+randomUUID(),type:'authenticated',overwrite:'false',upload_preset:preset},signatureIssued:false,providerVerified:false,writePerformed:false};
}
