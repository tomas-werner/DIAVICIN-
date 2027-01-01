// Chaîne déterministe par tenant. Une preuve externe d'ancrage reste nécessaire.
import {createHash} from 'node:crypto';
const clean=v=>String(v??'').replace(/(password|secret|token|cin)\s*[:=]\s*\S+/gi,'$1=[masqué]').slice(0,200);
export function chainEntry(prev,input={}){
 const errors=[];
 for(const k of ['tenantId','actor','action','at'])if(typeof input[k]!=='string'||!input[k].trim())errors.push(k+'_requis');
 if(prev&&(prev.tenantId!==input.tenantId||!Number.isSafeInteger(prev.seq)||prev.seq<1||prev.seq>=Number.MAX_SAFE_INTEGER||!/^[a-f0-9]{64}$/.test(prev.hash)))errors.push('chaine_precedente_invalide');
 const seq=(prev?.seq||0)+1,prevHash=prev?.hash||'GENESIS',detail=clean(input.detail);
 const hash=createHash('sha256').update(JSON.stringify([prevHash,seq,input.tenantId,input.actor,input.action,input.at,detail])).digest('hex');
 return{ok:errors.length===0,errors,seq,prevHash,hash,tenantId:input.tenantId,actor:input.actor,action:input.action,at:input.at,detail,writePerformed:false};
}
export function verifyChain(entries=[],expectedHead=null){
 let prev=null;
 for(const e of entries){const r=chainEntry(prev,e);if(!r.ok||r.seq!==e.seq||r.hash!==e.hash||r.prevHash!==e.prevHash)return{ok:false,atSeq:e.seq};prev=e;}
 if(expectedHead&&(expectedHead.seq!==(prev?.seq||0)||expectedHead.hash!==(prev?.hash||'GENESIS')))return{ok:false,reason:'tete_chaine_incoherente'};
 return{ok:true,count:entries.length};
}
