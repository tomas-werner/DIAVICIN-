// Contrat de préparation financière, sans connexion ni posting.
// Tous les objets de référence proviennent à terme d'une lecture serveur autoritative.
import {createHash} from 'node:crypto';
import {validUuid,can} from './auth.js';
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const digest=v=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');
const name=v=>typeof v==='string'&&v.trim()!==''&&v.length<=120&&v===v.trim();
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const actorValid=(a,perm)=>a?.human===true&&a.product==='business'&&validUuid(a.userId)&&validUuid(a.companyId)&&can(a.role,perm);
function linePlan(lines,accounts,tenant){
 if(!Array.isArray(lines)||lines.length<2||lines.length>500||!Array.isArray(accounts))return {ok:false,error:'lignes_non_valides'};
 let debit=0n,credit=0n;const canonical=[];
 for(const l of lines){
  if(!l||!name(l.account)||!accounts.some(a=>a&&a.companyId===tenant&&a.code===l.account&&a.active===true&&a.postable===true))return {ok:false,error:'compte_non_autorise'};
  if(!Number.isSafeInteger(l.debitCents)||!Number.isSafeInteger(l.creditCents)||l.debitCents<0||l.creditCents<0||(l.debitCents===0)===(l.creditCents===0))return {ok:false,error:'ligne_centimes_sens_unique'};
  debit+=BigInt(l.debitCents);credit+=BigInt(l.creditCents);canonical.push([l.account,l.debitCents,l.creditCents]);
 }
 if(debit===0n||debit!==credit||debit>BigInt(Number.MAX_SAFE_INTEGER))return {ok:false,error:'ecriture_desequilibree_ou_hors_precision'};
 return {ok:true,canonical,totalCents:Number(debit)};
}
const denied=error=>({ok:false,error,writePerformed:false,postingPerformed:false});
const contextValid=(tenant,period,journal,entryDate)=>period?.companyId===tenant&&period.status==='Ouverte'&&name(period.code)&&date(period.start)&&date(period.end)&&period.start<=period.end&&date(entryDate)&&entryDate>=period.start&&entryDate<=period.end&&journal?.companyId===tenant&&journal.active===true&&name(journal.code);
export function createJournalProposal({actor,source,period,journal,accounts,entryDate,lines,expectedVersion,reversalOf=null}={}){
 if(!actorValid(actor,'create'))return denied('preparateur_humain_requis');
 if(!source||source.companyId!==actor.companyId||!validUuid(source.id)||!validUuid(source.createdBy)||source.status!=='Validé'||!Number.isSafeInteger(source.version)||source.version<1||source.version!==expectedVersion)return denied('source_non_validee_ou_version_obsolete');
 if(!contextValid(actor.companyId,period,journal,entryDate))return denied('periode_ou_journal_non_autorise');
 if(reversalOf!==null&&(!validUuid(reversalOf.id)||reversalOf.companyId!==actor.companyId||reversalOf.sourceId!==source.id||reversalOf.status!=='posting_prouve'||reversalOf.reversed===true||reversalOf.reversalOf))return denied('contrepassation_non_autorisee');
 const checked=linePlan(reversalOf?(Array.isArray(reversalOf.lines)?reversalOf.lines.map(l=>({account:l?.account,debitCents:l?.creditCents,creditCents:l?.debitCents})):null):lines,accounts,actor.companyId);
 if(!checked.ok)return denied(checked.error);
 const sourceKey=digest(reversalOf?['reversal',actor.companyId,reversalOf.id]:['source',actor.companyId,source.id]);
 const payload={companyId:actor.companyId,sourceId:source.id,sourceVersion:source.version,sourceCreator:source.createdBy,proposer:actor.userId,period:period.code,journal:journal.code,entryDate,currency:'MAD',lines:checked.canonical,sourceKey,reversalOf:reversalOf?.id||null,totalCents:checked.totalCents};
 return {ok:true,proposal:payload,proposalHash:digest(payload),status:'a_valider_humainement',writePerformed:false,postingPerformed:false};
}
export function reviewJournalProposal({actor,proposal,proposalHash,source,period,journal,accounts,approvalPolicy,secondReviewer}={}){
 if(!actorValid(actor,'approve'))return denied('approbateur_humain_requis');
 if(!proposal||digest(proposal)!==proposalHash||proposal.companyId!==actor.companyId||proposal.currency!=='MAD')return denied('proposition_alteree');
 if(actor.userId===proposal.proposer||actor.userId===proposal.sourceCreator)return denied('separation_des_taches');
 if(!source||source.id!==proposal.sourceId||source.companyId!==actor.companyId||source.createdBy!==proposal.sourceCreator||source.version!==proposal.sourceVersion||source.status!=='Validé')return denied('source_modifiee');
 if(!contextValid(actor.companyId,period,journal,proposal.entryDate)||period.code!==proposal.period||journal.code!==proposal.journal)return denied('periode_ou_journal_non_autorise');
 const checked=linePlan(Array.isArray(proposal.lines)?proposal.lines.map(l=>({account:l?.[0],debitCents:l?.[1],creditCents:l?.[2]})):null,accounts,actor.companyId);
 if(!checked.ok||checked.totalCents!==proposal.totalCents)return denied('comptes_ou_montants_modifies');
 const threshold=approvalPolicy?.dualApprovalThresholdCents;
 if(approvalPolicy?.confirmed!==true||approvalPolicy.companyId!==actor.companyId||!(threshold===null||Number.isSafeInteger(threshold)&&threshold>=0))return denied('politique_approbation_non_confirmee');
 let approvers=[actor.userId];
 if(threshold!==null&&checked.totalCents>threshold){
  if(!actorValid(secondReviewer,'approve')||secondReviewer.companyId!==actor.companyId||[actor.userId,proposal.proposer,proposal.sourceCreator].includes(secondReviewer.userId))return denied('second_approbateur_distinct_requis');
  approvers.push(secondReviewer.userId);
 }
 return{ok:true,proposalHash,sourceKey:proposal.sourceKey,approvers,status:'approbation_a_persister',postingPerformed:false,writePerformed:false};
}
