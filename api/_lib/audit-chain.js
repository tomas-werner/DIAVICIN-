// Journal d'audit chaîné DIAVICIN (lot 243) — préparé, zéro écriture automatique.
import {createHash} from 'node:crypto';
const clean=v=>String(v??'').replace(/(password|secret|token|cin)\s*[:=]\s*\S+/gi,'$1=[masqué]');
export function chainEntry(prev,input={}){
 const errors=[];
 for(const k of ['tenantId','actor','action','at'])if(!input[k])errors.push(`${k}_requis`);
 const seq=(prev?.seq||0)+1, prevHash=prev?.hash||'GENESIS';
 const payload=[prevHash,seq,input.tenantId,input.actor,input.action,input.at,clean(input.detail)].join('|');
 const hash=createHash('sha256').update(payload).digest('hex');
 return{ok:errors.length===0,errors,seq,prevHash,hash,tenantId:input.tenantId,actor:input.actor,action:input.action,at:input.at,detail:clean(input.detail),writePerformed:false};
}
export function verifyChain(entries=[]){
 let prev=null;
 for(const e of entries){const r=chainEntry(prev,e);if(!r.ok||r.hash!==e.hash||r.prevHash!==e.prevHash)return{ok:false,atSeq:e.seq};prev=e;}
 return{ok:true,count:entries.length};
}
