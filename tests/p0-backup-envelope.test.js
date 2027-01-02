import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {sealArchive,openArchive} from '../tools/backup-envelope.mjs';
const key=randomBytes(32),data=Buffer.from('FICTIF-P0');
try{
 const sealed=sealArchive(data,key);
 assert.deepEqual(openArchive(sealed,key),data);assert.notDeepEqual(sealArchive(data,key),sealed);
 for(const pos of [0,22,sealed.length-1]){const altered=Buffer.from(sealed);altered[pos]^=1;assert.throws(()=>openArchive(altered,key))}
 assert.throws(()=>openArchive(sealed.subarray(0,-1),key));assert.throws(()=>openArchive(sealed,randomBytes(32)));
}finally{key.fill(0)}
console.log('P0-10 : enveloppe AES-256-GCM, modification, troncature et mauvaise clé refusées');
