// Validation de cohérence d'un dossier fictif/autoritatif. Ne constitue pas un avis juridique.
import {validUuid,can} from './auth.js';
const fail=error=>({ok:false,error});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=160;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const approved=x=>x?.status==='Validé'&&uuid(x.authorId)&&uuid(x.approverId)&&x.authorId!==x.approverId;
const versioned=(x,t)=>x&&x.companyId===t&&uuid(x.id)&&pos(x.version);
const actorOk=(a,t)=>a?.human===true&&a.product==='business'&&a.companyId===t&&uuid(a.userId)&&can(a.role,'approve');
const unique=(items,key)=>{if(!Array.isArray(items)||items.length>2000)return null;const m=new Map();for(const x of items){const k=key(x);if(!k||m.has(k))return null;m.set(k,x)}return m};
const add=(m,k,n)=>m.set(k,(m.get(k)||0n)+BigInt(n));
const sum=(items,key)=>items.reduce((s,x)=>s+BigInt(key(x)),0n);
const safe=n=>n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER);
const reviewable=(d,t,asOf)=>versioned(d,t)&&approved(d)&&date(d.date)&&d.date<=asOf;
const linked=(d,c)=>d.contractId===c.id&&d.contractVersion===c.version&&d.buyerId===c.buyerId&&d.unitId===c.unitId&&d.currency==='MAD';
export function reviewVefaDossier({tenant,actor,asOf,contract,amendments,policy,documents,schedule,calls,payments,refunds,escrowEvents,escrowAccount}={}){
 if(!uuid(tenant)||!actorOk(actor,tenant)||!date(asOf)||!reviewable(contract,tenant,asOf)||contract.authorId===actor.userId||contract.approverId===actor.userId||contract.currency!=='MAD'||!uuid(contract.buyerId)||!uuid(contract.unitId)||!pos(contract.originalCents)||!pos(contract.priceCents)||contract.kind!=='vefa')return fail('contrat_ou_acteur');
 if(!reviewable(policy,tenant,asOf)||policy.active!==true||policy.action!=='vefa_review'||!date(policy.from)||!date(policy.to)||asOf<policy.from||asOf>policy.to||!Array.isArray(policy.requiredDocumentTypes)||!policy.requiredDocumentTypes.length||policy.requiredDocumentTypes.some(x=>!str(x))||new Set(policy.requiredDocumentTypes).size!==policy.requiredDocumentTypes.length)return fail('politique');
 const docs=unique(documents,d=>reviewable(d,tenant,asOf)&&linked(d,contract)&&str(d.type)&&typeof d.sha256==='string'&&/^[a-f0-9]{64}$/.test(d.sha256)&&d.humanReviewed===true?d.id:null);
 if(!docs||!policy.requiredDocumentTypes.every(k=>[...docs.values()].some(d=>d.type===k)))return fail('pieces_manquantes');
 const am=unique(amendments,d=>reviewable(d,tenant,asOf)&&linked(d,contract)&&pos(d.sequence)&&Number.isSafeInteger(d.deltaCents)&&d.deltaCents!==0?String(d.sequence):null);
 if(!am||!unique(amendments,d=>d.id))return fail('avenants');
 let price=BigInt(contract.originalCents);
 for(let i=1;i<=am.size;i++){const d=am.get(String(i));if(!d||d.fromRevision!==i||d.toRevision!==i+1||!docs.has(d.documentId)||d.documentVersion!==docs.get(d.documentId).version)return fail('avenant_version_piece');price+=BigInt(d.deltaCents);if(!safe(price)||price===0n)return fail('prix_avenant')}
 if(contract.revision!==am.size+1||price!==BigInt(contract.priceCents))return fail('prix_version_contrat');
 const instal=unique(schedule,d=>reviewable(d,tenant,asOf)&&linked(d,contract)&&date(d.due)&&pos(d.amountCents)?d.id:null);
 if(!instal||!instal.size||sum(schedule,d=>d.amountCents)!==price)return fail('echeancier');
 const called=unique(calls,d=>reviewable(d,tenant,asOf)&&linked(d,contract)&&pos(d.amountCents)&&instal.has(d.scheduleId)&&instal.get(d.scheduleId).version===d.scheduleVersion&&docs.has(d.evidenceId)&&docs.get(d.evidenceId).version===d.evidenceVersion?d.id:null);
 if(!called)return fail('appels');
 const byInst=new Map();for(const c of calls){add(byInst,c.scheduleId,c.amountCents);if(byInst.get(c.scheduleId)>BigInt(instal.get(c.scheduleId).amountCents))return fail('surappel')}
 if(!versioned(escrowAccount,tenant)||!approved(escrowAccount)||escrowAccount.active!==true||escrowAccount.kind!=='escrow'||escrowAccount.currency!=='MAD')return fail('compte_sequestre');
 const paid=unique(payments,d=>reviewable(d,tenant,asOf)&&linked(d,contract)&&called.has(d.callId)&&called.get(d.callId).version===d.callVersion&&pos(d.amountCents)&&str(d.externalRef)&&d.postedEvidence===true&&d.escrowAccountId===escrowAccount.id&&d.escrowAccountVersion===escrowAccount.version?d.id:null);
 if(!paid||!unique(payments,p=>p.externalRef))return fail('paiement_ou_doublon');
 const byCall=new Map();for(const p of payments){if(p.date<called.get(p.callId).date)return fail('paiement_avant_appel');add(byCall,p.callId,p.amountCents);if(byCall.get(p.callId)>BigInt(called.get(p.callId).amountCents))return fail('surencaissement')}
 const rs=unique(refunds,d=>reviewable(d,tenant,asOf)&&linked(d,contract)&&paid.has(d.paymentId)&&paid.get(d.paymentId).version===d.paymentVersion&&pos(d.amountCents)&&str(d.reason)&&docs.has(d.evidenceId)&&docs.get(d.evidenceId).version===d.evidenceVersion&&docs.get(d.evidenceId).allowedRefundCents===d.amountCents?d.id:null);
 if(!rs||!unique(refunds,d=>d.evidenceId))return fail('remboursement_preuve');
 const byPayRefund=new Map();for(const r of refunds){const p=paid.get(r.paymentId);if(r.date<p.date)return fail('remboursement_date');add(byPayRefund,r.paymentId,r.amountCents);if(byPayRefund.get(r.paymentId)>BigInt(p.amountCents))return fail('surremboursement')}
 // Les décaissements sont déclarés dans ce registre, jamais effectués par le contrat.
 const events=unique(escrowEvents,d=>reviewable(d,tenant,asOf)&&linked(d,contract)&&pos(d.amountCents)&&str(d.externalRef)&&d.postedEvidence===true&&d.escrowAccountId===escrowAccount.id&&d.escrowAccountVersion===escrowAccount.version&&['deposit','release','refund'].includes(d.kind)?d.id:null);
 if(!events||!unique(escrowEvents,e=>e.externalRef))return fail('mouvements_sequestre');
 let balance=0n;const deposits=new Set(),paidRefunds=new Set();
 const ordered=[...escrowEvents].sort((a,b)=>a.sequence-b.sequence);
 for(const [i,e] of ordered.entries()){
  if(e.sequence!==i+1||i>0&&e.date<ordered[i-1].date)return fail('sequence_sequestre');
  if(e.kind==='deposit'){const p=paid.get(e.sourceId);if(!p||p.version!==e.sourceVersion||p.amountCents!==e.amountCents||e.date<p.date||deposits.has(p.id))return fail('depot_non_rapproche');deposits.add(p.id);balance+=BigInt(e.amountCents)}
  else if(e.kind==='refund'){const r=rs.get(e.sourceId);if(!r||r.version!==e.sourceVersion||r.amountCents!==e.amountCents||e.date<r.date||!deposits.has(r.paymentId)||paidRefunds.has(r.id))return fail('remboursement_non_rapproche');paidRefunds.add(r.id);balance-=BigInt(e.amountCents)}
  else {const d=docs.get(e.sourceId);if(!d||d.version!==e.sourceVersion||d.type!==policy.releaseEvidenceType||d.allowedReleaseCents!==e.amountCents||e.date<d.date||ordered.slice(0,i).some(x=>x.kind==='release'&&x.sourceId===e.sourceId))return fail('deblocage_non_autorise');balance-=BigInt(e.amountCents)}
  if(!safe(balance))return fail('sequestre_insuffisant');
 }
 if(deposits.size!==paid.size)return fail('encaissements_non_rapproches');
 const netRefund=sum(refunds.filter(r=>paidRefunds.has(r.id)),r=>r.amountCents),grossPaid=sum(payments,p=>p.amountCents);
 const due=calls.filter(c=>instal.get(c.scheduleId).due<=asOf).reduce((n,c)=>n+BigInt(c.amountCents)-(byCall.get(c.id)||0n)+refunds.filter(r=>paidRefunds.has(r.id)&&paid.get(r.paymentId).callId===c.id).reduce((s,r)=>s+BigInt(r.amountCents),0n),0n);
 const pendingRefund=sum(refunds.filter(r=>!paidRefunds.has(r.id)),r=>r.amountCents);
 if(pendingRefund>balance||!safe(due))return fail('remboursement_en_attente_non_couvert');
 return {ok:true,decision:'dossier_a_revoir_humainement',priceCents:Number(price),calledCents:Number(sum(calls,c=>c.amountCents)),paidCents:Number(grossPaid-netRefund),overdueCents:Number(due),escrowBalanceCents:Number(balance),pendingRefundCents:Number(pendingRefund),automaticActions:0};
}

export function reviewWorksProgress({tenant,actor,asOf,market,amendments,certificates,policy,receipt}={}){
 if(!uuid(tenant)||!actorOk(actor,tenant)||!date(asOf)||!reviewable(market,tenant,asOf)||market.authorId===actor.userId||market.approverId===actor.userId||!uuid(market.projectId)||!uuid(market.supplierId)||market.currency!=='MAD'||!pos(market.originalCents)||!nat(market.retentionLimitCents)||!pos(market.totalCents))return fail('marche');
 if(!reviewable(policy,tenant,asOf)||policy.action!=='works_review'||policy.active!==true||!date(policy.from)||!date(policy.to)||asOf<policy.from||asOf>policy.to)return fail('politique_travaux');
 const scope=d=>reviewable(d,tenant,asOf)&&d.marketId===market.id&&d.marketVersion===market.version&&d.projectId===market.projectId&&d.supplierId===market.supplierId&&d.currency==='MAD';
 const am=unique(amendments,d=>scope(d)&&pos(d.sequence)&&Number.isSafeInteger(d.deltaCents)&&d.deltaCents!==0&&str(d.approvedEvidence)?String(d.sequence):null);
 if(!am||!unique(amendments,d=>d.id))return fail('avenants_travaux');let total=BigInt(market.originalCents);for(let i=1;i<=am.size;i++){const d=am.get(String(i));if(!d)return fail('sequence_avenants');total+=BigInt(d.deltaCents);if(!safe(total)||total===0n)return fail('montant_marche')}
 if(market.revision!==am.size+1||total!==BigInt(market.totalCents))return fail('version_marche');
 const cert=unique(certificates,d=>scope(d)&&pos(d.sequence)&&pos(d.grossCents)&&nat(d.retentionCents)&&d.retentionCents<=d.grossCents&&str(d.measureEvidence)?String(d.sequence):null);
 if(!cert||!unique(certificates,d=>d.id))return fail('situation');
 let gross=0n,retention=0n;
 for(let i=1;i<=cert.size;i++){const c=cert.get(String(i));if(!c)return fail('sequence_situations');gross+=BigInt(c.grossCents);retention+=BigInt(c.retentionCents)}
 if(gross>total||retention>BigInt(market.retentionLimitCents))return fail('depassement_marche_ou_retenue');
 if(receipt){
  if(!scope(receipt)||!str(receipt.pvRef)||!uuid(receipt.signatoryId)||receipt.signatoryId===receipt.authorId||receipt.signatoryId===actor.userId||!Array.isArray(receipt.reserves)||!unique(receipt.reserves,r=>r&&str(r.id)&&str(r.description)&&uuid(r.responsibleId)&&date(r.due)&&['open','closed'].includes(r.status)&& (r.status==='open'||str(r.closureEvidence))?r.id:null))return fail('pv_ou_reserves');
 }
 return {ok:true,decision:'situation_a_revoir_humainement',marketCents:Number(total),certifiedCents:Number(gross),retentionCents:Number(retention),netCertifiedCents:Number(gross-retention),remainingCents:Number(total-gross),openReserves:receipt?receipt.reserves.filter(r=>r.status==='open').length:null,automaticActions:0};
}
