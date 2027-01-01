// ERP-08C : Muse/Copilot optionnel en mode démonstration ; pas de fournisseur ni outil d'action.
import { createHash } from 'node:crypto';
import { checkGedScope } from './ged-review-contract.js';
const fail=reason=>({ok:false,reason,abstain:true,writePerformed:false,providerCalled:false});
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export function prepareCopilotContext({tenant,actor,grant,asOf,documents,chunks,policy}={}){
  if(policy?.enabled!==true||policy.syntheticOnly!==true||policy.freeConfirmed!==true||policy.toolsEnabled!==false) return fail('ia_desactivee');
  if(!Array.isArray(documents)||!documents.length||documents.length>20||!Array.isArray(chunks)||!chunks.length||chunks.length>30) return fail('sources_absentes');
  const docs=new Map(),parts=new Map();let total=0;
  for(const doc of documents){
    if(doc?.companyId!==tenant||doc.synthetic!==true||doc.status!=='Validé'||doc.clearance!=='approved'||!Number.isSafeInteger(doc.version)||doc.version<1||!hash(doc.sha256)||
      docs.has(doc.id)||!checkGedScope({tenant,actor,grant,asOf,documentId:doc.id,action:'copilot_read'})) return fail('document_non_autorise');
    docs.set(doc.id,doc);
  }
  for(const c of chunks){
    const doc=docs.get(c?.documentId);
    if(!doc||c.companyId!==tenant||c.documentVersion!==doc.version||c.documentSha256!==doc.sha256||c.synthetic!==true||
      typeof c.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(c.id)||parts.has(c.id)||!text(c.text,2000)||
      !hash(c.sha256)||createHash('sha256').update(c.text,'utf8').digest('hex')!==c.sha256) return fail('passage_non_autorise');
    total+=c.text.length;if(total>12000)return fail('contexte_trop_long');
    parts.set(c.id,Object.freeze({id:c.id,documentId:doc.id,version:doc.version,documentSha256:doc.sha256,sha256:c.sha256,text:c.text}));
  }
  // Texte non fiable : l'intégrateur doit le délimiter ; aucun outil métier exposé.
  return {ok:true,context:Object.freeze([...parts.values()]),tools:Object.freeze([]),writePerformed:false,providerCalled:false};
}
export function reviewCopilotDraft({prepared,draft}={}){
  if(prepared?.ok!==true||!Array.isArray(prepared.context)||prepared.tools?.length!==0||draft?.mode!=='proposal'||draft.action!==undefined||
    !Array.isArray(draft.claims)||!draft.claims.length||draft.claims.length>15) return fail('proposition_absente');
  const parts=new Map(prepared.context.map(c=>[c.id,c]));
  const claims=[];
  for(const claim of draft.claims){
    if(!text(claim?.text,600)||!Array.isArray(claim.citations)||!claim.citations.length||claim.citations.length>5) return fail('citation_requise');
    const citations=[];
    for(const citation of claim.citations){
      const c=parts.get(citation?.chunkId);
      if(!c||citation.documentId!==c.documentId||citation.version!==c.version||citation.documentSha256!==c.documentSha256||
        citation.sha256!==c.sha256||!text(citation.quote,300)||!c.text.includes(citation.quote)) return fail('citation_non_verifiable');
      citations.push({chunkId:c.id,documentId:c.documentId,version:c.version,sha256:c.sha256,quote:citation.quote});
    }
    claims.push({text:claim.text,citations});
  }
  // Citation vérifiable != vérité de l'affirmation. La décision et les écritures restent humaines.
  return {ok:true,claims,humanReviewRequired:true,faithfulnessProven:false,writePerformed:false,providerCalled:false};
}
