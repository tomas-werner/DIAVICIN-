import {createHash} from 'node:crypto';
import {validUuid} from '../auth.js';
import {detectHeaderMime} from '../ged-review-contract.js';
import {check,lock,validate} from './decisions.js';
const fields={document:['Document fictif (UUID)','uuid'],revision:['Numéro de version','number'],
  ref:['Texte du PDF de test','ref'],ocr:['Transcription OCR à vérifier','ref']};

// Générateur déterministe. Le serveur ne reçoit aucun octet en provenance d’un fichier utilisateur.
export function fixturePdf(ref){
  check(typeof ref==='string'&&/^FICTIF-[A-Z0-9-]{1,30}$/.test(ref));
  const stream='BT /F1 14 Tf 20 60 Td ('+ref+') Tj ET\n';
  const parts=['/Type /Catalog /Pages 2 0 R','/Type /Pages /Kids [3 0 R] /Count 1',
    '/Type /Page /Parent 2 0 R /MediaBox [0 0 480 120] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R',
    '/Type /Font /Subtype /Type1 /BaseFont /Helvetica','/Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
  let pdf='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n';
  parts.forEach((obj,i)=>{
    xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';
    pdf+=(i+1)+' 0 obj\n<< '+obj+(i===4?'':' >>')+'\nendobj\n';
  });
  return Buffer.from(pdf+xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n');
}
export function inspectFixture(bytes,ref){
  check(Buffer.isBuffer(bytes)&&bytes.length<=2048&&detectHeaderMime(bytes)==='application/pdf'
    &&bytes.equals(fixturePdf(ref)),'pdf_invalide');
  return createHash('sha256').update(bytes).digest('hex');
}
function dto(r,u){
  return {code:r.document_id+'/'+r.document_version,version:r.step,phase:r.phase,
    data:{document:r.document_id,revision:r.document_version,ref:r.ref,ocr:r.ocr},
    review:r.step===1&&r.author_id!==u.userId};
}
export async function quarantine(c,u,action,input={}){
  check(u?.product==='business'&&['admin','reviewer'].includes(u.role)&&validUuid(u.companyId)&&validUuid(u.userId),'ged_refusee',403);
  const proof=await c.query(`select count(*)::int n from pg_class where oid in
    ('public.ged_quarantine'::regclass,'public.ged_review_scopes'::regclass) and relforcerowsecurity
    and row_security_active(oid) and not has_any_column_privilege(oid,'UPDATE,INSERT WITH GRANT OPTION')
    and not has_table_privilege(oid,'DELETE,TRUNCATE,TRIGGER')`);
  check(proof.rows[0].n===2,'droits_ged_excessifs',503);
  if(action==='list'){
    const offset=Number(input.offset??0);check(Number.isSafeInteger(offset)&&offset>=0&&offset<=100000);
    const {rows}=await c.query(`select distinct on(document_id,document_version) * from public.ged_quarantine
      where company_id=$1 order by document_id,document_version desc,step desc limit 51 offset $2`,[u.companyId,offset]);
    return {fields,rows:rows.slice(0,50).map(r=>dto(r,u)),more:rows.length>50,immutable:true};
  }
  const first=action==='propose';
  if(first)validate(fields,input.data);
  else check(['approve','reject'].includes(action)&&typeof input.code==='string'&&!input.data);
  const [doc,num,extra]=first?[input.data.document,input.data.revision]:input.code.split('/');
  const version=Number(num);
  check(validUuid(doc)&&extra===undefined&&Number.isSafeInteger(version)&&version>0&&input.version===(first?0:1));
  const k=[u.companyId,doc,version];
  await lock(c,u.companyId,'ged',doc);
  const old=(await c.query(`select * from public.ged_quarantine where company_id=$1 and document_id=$2
     and document_version=$3 order by step desc limit 1`,k)).rows[0];
  check(first?!old:old?.step===1&&old.author_id!==u.userId,'revue_document_refusee',403);
  const {ref,ocr}=first?input.data:old;
  check(action!=='approve'||ref===ocr,'ocr_a_corriger');
  const stored=(await c.query('select bytes from public.ged_private_files where company_id=$1 and document_id=$2 and version=$3',k)).rows[0];
  check(stored,'fichier_introuvable',404);
  const hash=inspectFixture(Buffer.from(stored.bytes),ref);
  const phase=first?'pending':action==='approve'?'approved':'rejected';
  const result=await c.query(`insert into public.ged_quarantine(company_id,document_id,document_version,
    sha256,author_id,actor_id,ref,ocr,step,phase) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning *`,
    [...k,hash,first?u.userId:old.author_id,u.userId,ref,ocr,first?1:2,phase]);
  return {record:dto(result.rows[0],u),signaturePerformed:false};
}
