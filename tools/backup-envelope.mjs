import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
const MAGIC=Buffer.from('DIAVICIN-PG-BACKUP-V1');
export function sealArchive(data,key){
 if(!Buffer.isBuffer(data)||!data.length||!Buffer.isBuffer(key)||key.length!==32)throw Error('archive ou clé invalide');
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(MAGIC);
 const ciphertext=Buffer.concat([cipher.update(data),cipher.final()]);
 return Buffer.concat([MAGIC,iv,cipher.getAuthTag(),ciphertext]);
}
export function openArchive(archive,key){
 const offset=MAGIC.length;
 if(!Buffer.isBuffer(archive)||archive.length<=offset+28||!archive.subarray(0,offset).equals(MAGIC)||!Buffer.isBuffer(key)||key.length!==32)throw Error('archive ou clé invalide');
 const decipher=createDecipheriv('aes-256-gcm',key,archive.subarray(offset,offset+12));decipher.setAAD(MAGIC);decipher.setAuthTag(archive.subarray(offset+12,offset+28));
 return Buffer.concat([decipher.update(archive.subarray(offset+28)),decipher.final()]);
}
