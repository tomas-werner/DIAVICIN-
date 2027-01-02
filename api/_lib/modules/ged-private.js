import {createHash} from 'node:crypto';
import {validUuid} from '../auth.js';
import {check} from './decisions.js';
import {inspectFixture} from './ged.js';
export const gedIntake={
 domain:'admin',kind:'ged_intake',fields:{document:['Document fictif (UUID)','uuid'],revision:['Version','number'],ref:['Texte synthétique','ref']},
 key:d=>d.document+'/'+d.revision,
 async verify(c,u,d){check(d.revision>=1,'version_ged_invalide');}
};
export async function privateFile(c,u,action,input){
 check(action==='list'&&u?.product==='business'&&['admin','reviewer'].includes(u.role)&&validUuid(input.document),'fichier_refuse',403);
 const version=Number(input.revision);check(Number.isSafeInteger(version)&&version>0,'version_ged_invalide');
 const r=(await c.query("select bytes,sha256,mime from public.ged_private_files where company_id=$1 and document_id=$2 and version=$3",[u.companyId,input.document,version])).rows[0];
 check(r,'fichier_introuvable',404);
 const bytes=Buffer.from(r.bytes);
 const ref=bytes.length<=2048&&/\((FICTIF-[A-Z0-9-]{1,30})\) Tj ET/.exec(bytes.toString('ascii'))?.[1];
 check(ref&&r.mime==='application/pdf'&&createHash('sha256').update(bytes).digest('hex')===r.sha256,'fichier_corrompu',503);
 try{inspectFixture(bytes,ref)}catch{check(false,'fichier_corrompu',503)}
 return {base64:bytes.toString('base64'),sha256:r.sha256,mime:r.mime};
}
