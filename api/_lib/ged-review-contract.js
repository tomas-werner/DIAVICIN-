// ERP-08B : contrats locaux de revue GED (uniquement fixtures).
// Entrées autoritatives à charger côté serveur ; jamais directement depuis req.body.
import { createHash } from 'node:crypto';
import { validUuid, can } from './auth.js';
import { GED_MAX_BYTES } from './cloudinary-policy.js';
const uuid = v => validUuid(v) && v === v.toLowerCase();
const hash = v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const pos = n => Number.isSafeInteger(n) && n > 0;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v+'T00:00:00Z').toISOString().slice(0,10) === v;
const deny = error => ({ok:false,error,writePerformed:false,quarantine:true});
const approved = x => x?.status==='Validé' && uuid(x.authorId) && uuid(x.approverId) && x.authorId!==x.approverId;
const versioned = (x,tenant) => x?.companyId===tenant && uuid(x.id) && pos(x.version);
const perms = {document_review:'approve',ocr_review:'approve',copilot_read:'read'};
export function checkGedScope({tenant,actor,grant,documentId,action,asOf}={}) {
  if(!uuid(tenant)||!date(asOf)||!uuid(documentId)||actor?.human!==true||actor.product!=='business'||
    actor.companyId!==tenant||!uuid(actor.userId)||!Object.hasOwn(perms,action)||!can(actor.role,perms[action])) return false;
  return versioned(grant,tenant)&&approved(grant)&&grant.active===true&&grant.userId===actor.userId&&
    grant.authorId!==actor.userId&&grant.approverId!==actor.userId&&date(grant.from)&&date(grant.to)&&
    grant.from<=asOf&&asOf<=grant.to&&Array.isArray(grant.actions)&&grant.actions.includes(action)&&
    Array.isArray(grant.documentIds)&&grant.documentIds.includes(documentId);
}
// Uniquement reconnaissance d'en-tête (pas une preuve de validité intégrale du format).
export function detectHeaderMime(bytes) {
  if(!Buffer.isBuffer(bytes)) return null;
  if(bytes.subarray(0,5).toString('ascii')==='%PDF-') return 'application/pdf';
  if(bytes.subarray(0,3).equals(Buffer.from([0xff,0xd8,0xff]))) return 'image/jpeg';
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if(bytes.length>=12&&bytes.subarray(0,4).toString('ascii')==='RIFF'&&bytes.subarray(8,12).toString('ascii')==='WEBP') return 'image/webp';
  if(bytes.subarray(0,4).equals(Buffer.from([73,73,42,0]))||bytes.subarray(0,4).equals(Buffer.from([77,77,0,42]))) return 'image/tiff';
  return null;
}
export function reviewDocument({tenant,actor,grant,asOf,document,previous=null,intent,receipt,scan,bytes}={}) {
  if(!versioned(document,tenant)||document.synthetic!==true||document.status!=='En attente validation'||!uuid(document.authorId)||
    document.authorId===actor?.userId||!checkGedScope({tenant,actor,grant,documentId:document.id,action:'document_review',asOf})) return deny('document_ou_droit');
  if(document.version===1?previous!==null:(!versioned(previous,tenant)||previous.id!==document.id||previous.version!==document.version-1||
    !approved(previous)||previous.synthetic!==true||!hash(previous.sha256)||previous.sha256!==document.previousSha256)) return deny('chaine_versions');
  if(!versioned(intent,tenant)||intent.documentId!==document.id||intent.documentVersion!==document.version||intent.synthetic!==true||
    !uuid(intent.authorId)||intent.authorId!==document.authorId||!date(intent.expiresOn)||intent.expiresOn<asOf||
    !hash(intent.expectedSha256)||!pos(intent.expectedBytes)||intent.expectedBytes>GED_MAX_BYTES||
    typeof intent.publicId!=='string'||!intent.publicId.startsWith('diavicin/'+tenant+'/')||intent.publicId.length>200||
    !/^[a-zA-Z0-9/_-]+$/.test(intent.publicId)||intent.publicId.includes('//')) return deny('intent_invalide');
  if(!Buffer.isBuffer(bytes)||bytes.length!==intent.expectedBytes) return deny('taille_octets');
  const sha256=createHash('sha256').update(bytes).digest('hex'),mime=detectHeaderMime(bytes);
  if(sha256!==intent.expectedSha256||!mime||mime!==intent.expectedMime||(previous&&sha256===previous.sha256)) return deny('empreinte_ou_mime');
  if(!versioned(receipt,tenant)||receipt.intentId!==intent.id||receipt.intentVersion!==intent.version||receipt.publicId!==intent.publicId||
    receipt.synthetic!==true||receipt.providerVerified!==true||receipt.deliveryType!=='authenticated'||receipt.sha256!==sha256||
    receipt.sizeBytes!==bytes.length||receipt.mime!==mime) return deny('preuve_livraison');
  if(!versioned(scan,tenant)||scan.receiptId!==receipt.id||scan.receiptVersion!==receipt.version||scan.sha256!==sha256||
    scan.synthetic!==true||scan.status!=='clean'||scan.engineValidated!==true||!uuid(scan.evidenceId)) return deny('scan_non_prouve');
  return {ok:true,reviewRequired:true,sha256,mime,documentId:document.id,version:document.version,writePerformed:false,quarantine:true};
}
export function reviewOcr({tenant,actor,grant,asOf,document,pages,threshold,review}={}) {
  if(!versioned(document,tenant)||!approved(document)||document.synthetic!==true||document.clearance!=='approved'||!hash(document.sha256)||
    !checkGedScope({tenant,actor,grant,documentId:document.id,action:'ocr_review',asOf})||
    !Number.isFinite(threshold)||threshold<0||threshold>1||!pos(document.pageCount)||document.pageCount>200||
    !Array.isArray(pages)||pages.length!==document.pageCount) return deny('ocr_contexte');
  const hashes=new Set();let lowConfidence=0;
  for(let i=0;i<pages.length;i++){
    const p=pages[i];
    if(p?.order!==i+1||p.companyId!==tenant||p.documentId!==document.id||p.documentVersion!==document.version||p.documentSha256!==document.sha256||
      !hash(p.sha256)||hashes.has(p.sha256)||p.ocrDone!==true||p.error||!Number.isFinite(p.confidence)||p.confidence<0||p.confidence>1) return deny('page_non_conforme');
    hashes.add(p.sha256);if(p.confidence<threshold)lowConfidence++;
  }
  if(!versioned(review,tenant)||review.documentId!==document.id||review.documentVersion!==document.version||review.documentSha256!==document.sha256||
    review.reviewerId!==actor.userId||review.extractorId===actor.userId||!uuid(review.extractorId)||review.criticalReviewed!==true||
    review.sensitiveMasked!==true||(lowConfidence>0&&review.lowConfidenceReviewed!==true)) return deny('revue_humaine');
  return {ok:true,reviewRequired:true,lowConfidence,pageCount:pages.length,writePerformed:false,quarantine:true};
}
