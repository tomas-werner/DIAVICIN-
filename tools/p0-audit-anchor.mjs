// Independent witness for synthetic audit only. The witness never exports actor/detail rows.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {verifyChain} from '../api/_lib/audit-chain.js';
const HASH=/^[a-f0-9]{64}$/;
export function anchor(entries){
 if(!Array.isArray(entries)||!entries.length||!verifyChain(entries).ok)throw Error('chaîne non vérifiée');
 const last=entries.at(-1);
 return {version:1,scope:'synthetic-proof',count:entries.length,seq:last.seq,hash:last.hash};
}
export function verifyAnchor(entries,witness){
 if(!witness||witness.version!==1||witness.scope!=='synthetic-proof'||!Number.isSafeInteger(witness.count)||witness.count<1||witness.seq!==witness.count||!HASH.test(witness.hash)||!Array.isArray(entries)||entries.length<witness.count)return false;
 return verifyChain(entries.slice(0,witness.count),{seq:witness.seq,hash:witness.hash}).ok&&verifyChain(entries).ok;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const input=process.argv[2];if(!input)throw Error('Fichier de témoin synthétique requis');
 const entries=JSON.parse(readFileSync(input,'utf8'));
 // CLI restricted to the exact synthetic tenant and actors reserved for P0/ DATA01.
 if(!entries.every(e=>e.tenantId==='d0100000-0000-4000-8000-000000000001'&&/^d0100000-0000-4000-8000-0000000000[0-9]{2}$/.test(e.actor)&&/^d0100000-0000-4000-8000-0000000000[0-9]{2}$/.test(e.detail)))throw Error('témoin synthétique requis');
 if(process.argv[3]){
  if(!verifyAnchor(entries,JSON.parse(readFileSync(process.argv[3],'utf8'))))throw Error('ancrage non vérifié');
  console.log('Ancrage indépendant vérifié, préfixe non altéré.');
 }else console.log(JSON.stringify(anchor(entries),null,2));
}
