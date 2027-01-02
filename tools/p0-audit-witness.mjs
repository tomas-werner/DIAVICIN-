// Synthetic witness protocol: sign externally, pin public key outside the database.
// No credentials, raw audit rows or private key are written by this module.
import {createHash,createPublicKey,sign,verify} from 'node:crypto';
import {anchor,verifyAnchor} from './p0-audit-anchor.mjs';
const DAY=86400000,HEX=/^[a-f0-9]{64}$/;
const exact=(obj,keys)=>obj&&typeof obj==='object'&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const canonical=w=>Buffer.from(JSON.stringify(['DIAVICIN-P0-WITNESS-v1',w.scope,w.count,w.seq,w.hash,w.issuedAt,w.previous]));
const digest=w=>createHash('sha256').update(canonical(w)).update(w.signature).digest('hex');
function publicEd(key){
 const k=key?.type==='public'?key:createPublicKey(key);
 if(k.asymmetricKeyType!=='ed25519')throw Error('Ed25519 required');
 return k;
}
function synthetic(rows){
 return Array.isArray(rows)&&rows.length>0&&rows.every(r=>r.tenantId==='d0100000-0000-4000-8000-000000000001'&&/^d0100000-0000-4000-8000-0000000000[0-9]{2}$/.test(r.actor)&&/^d0100000-0000-4000-8000-0000000000[0-9]{2}$/.test(r.detail));
}
function signedValid(rows,w,key){
 if(!exact(w,['scope','count','seq','hash','issuedAt','previous','signature'])||w.scope!=='synthetic-proof'||!HEX.test(w.hash)||w.previous!==null&&!HEX.test(w.previous)||typeof w.signature!=='string'||!/^[-_A-Za-z0-9]{86}$/.test(w.signature))return false;
 const issued=Date.parse(w.issuedAt);
 if(!Number.isFinite(issued)||new Date(issued).toISOString()!==w.issuedAt)return false;
 return verifyAnchor(rows,{version:1,scope:w.scope,count:w.count,seq:w.seq,hash:w.hash})&&verify(null,canonical(w),publicEd(key),Buffer.from(w.signature,'base64url'));
}
export function verifyWitness(rows,w,publicKey,{previous=null,now=Date.now(),maxAgeMs=DAY}={}){
 try{
  if(!synthetic(rows)||!Number.isFinite(now)||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<=0||maxAgeMs>DAY||!signedValid(rows,w,publicKey))return false;
  const issued=Date.parse(w.issuedAt);
  if(issued>now||now-issued>maxAgeMs)return false;
  if(previous===null)return w.previous===null;
  return signedValid(rows,previous,publicKey)&&w.previous===digest(previous)&&w.count>=previous.count&&issued>Date.parse(previous.issuedAt)&&issued-Date.parse(previous.issuedAt)<=maxAgeMs;
 }catch{return false}
}
export function signWitness(rows,privateKey,publicKey,{previous=null,now=Date.now(),maxAgeMs=DAY}={}){
 if(!synthetic(rows)||privateKey?.asymmetricKeyType!=='ed25519')throw Error('synthetic audit and Ed25519 key required');
 const {scope,count,seq,hash}=anchor(rows);
 const w={scope,count,seq,hash,issuedAt:new Date(now).toISOString(),previous:previous?digest(previous):null};
 w.signature=sign(null,canonical(w),privateKey).toString('base64url');
 if(!verifyWitness(rows,w,publicKey,{previous,now,maxAgeMs}))throw Error('checkpoint invalid, late, or wrong pinned witness');
 return w;
}
