// Politique GED/Cloudinary DIAVICIN (lot 238) — préparée, fail-closed, aucun secret.
// Upload réel seulement après clés en saisie sécurisée + OCR validation humaine.
export const GED_ALLOWED_FORMATS=['pdf','jpg','jpeg','png','webp','tif','tiff'];
export const GED_MAX_BYTES=25*1024*1024;
const slug=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
export function validateUpload({module='ged',company='',filename='',sizeBytes=0,sha256=''}={}){
  const deny=reason=>({allowed:false,reason,writePerformed:false,ocrStatus:'a_verifier',quarantine:true});
  const ext=String(filename).split('.').pop()?.toLowerCase();
  if(!GED_ALLOWED_FORMATS.includes(ext))return deny('format_refuse');
  if(!Number.isFinite(sizeBytes)||sizeBytes<=0||sizeBytes>GED_MAX_BYTES)return deny('taille_refusee');
  if(!/^[a-f0-9]{64}$/.test(String(sha256)))return deny('sha256_requis');
  const folder='diavicin/'+(slug(company)||'societe')+'/'+(slug(module)||'ged');
  return {allowed:true,reason:'upload_a_signer',folder,format:ext,writePerformed:false,
    ocrStatus:'a_verifier',quarantine:true,humanValidationRequired:true};
}
