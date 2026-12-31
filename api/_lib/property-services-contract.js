// Contrats locaux locatif, copropriété et patrimoine/SAV. Aucun acte automatique.
import {validUuid,can} from './auth.js';
const fail=error=>({ok:false,error});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=120;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const approved=x=>x?.status==='Validé'&&uuid(x.authorId)&&uuid(x.approverId)&&x.authorId!==x.approverId;
const versioned=(x,t)=>x&&x.companyId===t&&uuid(x.id)&&pos(x.version);
const actorOk=(a,t)=>a?.human===true&&a.product==='business'&&a.companyId===t&&uuid(a.userId)&&can(a.role,'approve');
const reviewable=(d,t,asOf)=>versioned(d,t)&&approved(d)&&date(d.date)&&d.date<=asOf;
const unique=(items,key)=>{if(!Array.isArray(items)||items.length>2000)return null;const m=new Map();for(const x of items){const k=key(x);if(!k||m.has(k))return null;m.set(k,x)}return m};
const safe=n=>n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER);
const sum=(items,key)=>items.reduce((s,x)=>s+BigInt(key(x)),0n);
const policyOk=(p,t,on,action)=>reviewable(p,t,on)&&p.active===true&&p.action===action&&date(p.from)&&date(p.to)&&p.from<=on&&on<=p.to;
export function reviewRental({tenant,actor,asOf,lease,asset,mandate,policy,indexation,charges,receipts}={}){
 if(!uuid(tenant)||!actorOk(actor,tenant)||!date(asOf)||!reviewable(lease,tenant,asOf)||lease.authorId===actor.userId||lease.approverId===actor.userId||
 !uuid(lease.tenantPartyId)||!uuid(lease.ownerId)||!pos(lease.baseRentCents)||lease.currency!=='MAD'||!date(lease.from)||!date(lease.to)||lease.from>lease.to)return fail('bail');
 if(!reviewable(asset,tenant,asOf)||asset.id!==lease.assetId||asset.version!==lease.assetVersion||asset.kind!=='rental_unit'||asset.ownerId!==lease.ownerId||!reviewable(mandate,tenant,asOf)||mandate.id!==lease.mandateId||mandate.version!==lease.mandateVersion||mandate.ownerId!==lease.ownerId||mandate.assetId!==asset.id||!date(mandate.from)||!date(mandate.to)||mandate.from>lease.from||mandate.to<lease.to)return fail('mandat_patrimoine');
 if(!policyOk(policy,tenant,asOf,'rental_review'))return fail('politique');
 let rent=lease.baseRentCents;
 if(indexation){
  if(!reviewable(indexation,tenant,asOf)||indexation.leaseId!==lease.id||indexation.leaseVersion!==lease.version||indexation.policyId!==policy.id||indexation.policyVersion!==policy.version||!date(indexation.effective)||indexation.effective<lease.from||indexation.effective>lease.to||!pos(indexation.indexNumerator)||!pos(indexation.indexDenominator)||!str(indexation.approvedSource)||!pos(indexation.newRentCents)||policy.rounding!=='floor_cent')return fail('indexation');
  const value=BigInt(rent)*BigInt(indexation.indexNumerator)/BigInt(indexation.indexDenominator);
  if(!safe(value)||value!==BigInt(indexation.newRentCents))return fail('indexation_montant');
  if(indexation.effective<=asOf)rent=indexation.newRentCents;
 }
 const scope=x=>reviewable(x,tenant,asOf)&&x.leaseId===lease.id&&x.leaseVersion===lease.version&&x.currency==='MAD';
 const invoices=unique(charges,c=>scope(c)&&['rent','charge'].includes(c.kind)&&pos(c.amountCents)&&date(c.due)&&date(c.periodStart)&&date(c.periodEnd)&&c.periodStart<=c.periodEnd&&c.periodStart>=lease.from&&c.periodEnd<=lease.to&&str(c.sourceRef)?c.id:null);
 if(!invoices||!unique(charges,c=>c.sourceRef))return fail('appels_loyer_charges');
 const rents=charges.filter(c=>c.kind==='rent').sort((a,b)=>a.periodStart.localeCompare(b.periodStart));let previousEnd='';
 for(const c of rents){
  if(c.periodStart<=previousEnd||indexation&&c.periodStart<indexation.effective&&c.periodEnd>=indexation.effective)return fail('periodes_chevauchantes_ou_prorata');
  const expected=indexation&&c.periodStart>=indexation.effective?indexation.newRentCents:lease.baseRentCents;
  // Only a full calendar month is accepted; partial rent must be contractually reviewed.
  const next=new Date(c.periodStart+'T00:00:00Z');next.setUTCMonth(next.getUTCMonth()+1);next.setUTCDate(0);
  if(!c.periodStart.endsWith('-01')||next.toISOString().slice(0,10)!==c.periodEnd||c.amountCents!==expected)return fail('mois_ou_montant_loyer');
  previousEnd=c.periodEnd;
 }
 const payments=unique(receipts,r=>scope(r)&&pos(r.amountCents)&&str(r.externalRef)&&r.postedEvidence===true&&invoices.has(r.chargeId)&&r.chargeVersion===invoices.get(r.chargeId).version?r.id:null);
 if(!payments||!unique(receipts,r=>r.externalRef))return fail('reglement');
 const byCharge=new Map();for(const r of receipts){const c=invoices.get(r.chargeId);if(r.date<c.date)return fail('date_reglement');const v=(byCharge.get(c.id)||0n)+BigInt(r.amountCents);if(v>BigInt(c.amountCents))return fail('surreglement');byCharge.set(c.id,v)}
 const total=sum(charges,c=>c.amountCents),paid=sum(receipts,r=>r.amountCents),overdue=charges.filter(c=>c.due<=asOf).reduce((n,c)=>n+BigInt(c.amountCents)-(byCharge.get(c.id)||0n),0n);
 if(!safe(total)||!safe(paid)||!safe(overdue))return fail('precision');
 return {ok:true,decision:'dossier_locatif_a_revoir',currentRentCents:rent,chargedCents:Number(total),paidCents:Number(paid),overdueCents:Number(overdue),automaticActions:0};
}

export function reviewCondominiumAllocation({tenant,actor,asOf,association,policy,resolution,owners,expense}={}){
 if(!uuid(tenant)||!actorOk(actor,tenant)||!date(asOf)||!reviewable(association,tenant,asOf)||association.kind!=='condominium'||!policyOk(policy,tenant,asOf,'condominium_review')||policy.rounding!=='largest_remainder_id')return fail('copropriete_politique');
 const scope=d=>reviewable(d,tenant,asOf)&&d.associationId===association.id&&d.associationVersion===association.version;
 if(!scope(resolution)||resolution.authorId===actor.userId||resolution.approverId===actor.userId||!str(resolution.minutesEvidence)||resolution.policyId!==policy.id||resolution.policyVersion!==policy.version||!pos(resolution.approvedCents)||!pos(resolution.totalShares)||!str(resolution.costPool))return fail('resolution');
 if(!scope(expense)||expense.date<resolution.date||expense.resolutionId!==resolution.id||expense.resolutionVersion!==resolution.version||expense.costPool!==resolution.costPool||!pos(expense.amountCents)||expense.amountCents>resolution.approvedCents||expense.currency!=='MAD'||!str(expense.evidence))return fail('depense');
 const byUnit=unique(owners,o=>scope(o)&&uuid(o.unitId)&&uuid(o.ownerId)&&pos(o.shares)&&o.costPool===resolution.costPool?o.unitId:null);
 if(!byUnit||!byUnit.size||sum(owners,o=>o.shares)!==BigInt(resolution.totalShares))return fail('tantiemes');
 const amount=BigInt(expense.amountCents),total=BigInt(resolution.totalShares);
 const parts=owners.map(o=>{const mul=amount*BigInt(o.shares);return {unitId:o.unitId,ownerId:o.ownerId,ownerVersion:o.version,cents:mul/total,rem:mul%total}});
 const residual=amount-parts.reduce((n,x)=>n+x.cents,0n);
 parts.sort((a,b)=>a.rem>b.rem?-1:a.rem<b.rem?1:a.unitId.localeCompare(b.unitId));
 for(let i=0;i<Number(residual);i++)parts[i].cents+=1n;
 return {ok:true,decision:'repartition_a_revoir',totalCents:expense.amountCents,allocations:parts.map(({rem,cents,...p})=>({...p,amountCents:Number(cents)})),automaticActions:0};
}

export function reviewAssetService({tenant,actor,asOf,asset,policy,ticket,maintenance,proposed}={}){
 if(!uuid(tenant)||!actorOk(actor,tenant)||!date(asOf)||!reviewable(asset,tenant,asOf)||!['rental_unit','common_area','equipment','real_estate_unit'].includes(asset.kind)||!policyOk(policy,tenant,asOf,'maintenance_review'))return fail('patrimoine_politique');
 const scope=d=>reviewable(d,tenant,asOf)&&d.assetId===asset.id&&d.assetVersion===asset.version;
 if(!scope(ticket)||!['SAV','maintenance','HSE'].includes(ticket.kind)||!str(ticket.description)||!uuid(ticket.responsibleId)||!date(ticket.due)||!['open','assigned','resolved','closed'].includes(ticket.state))return fail('ticket');
 if(ticket.maintenanceId&&!maintenance)return fail('contrat_maintenance_manquant');
 if(maintenance&&(!scope(maintenance)||maintenance.id!==ticket.maintenanceId||maintenance.version!==ticket.maintenanceVersion||!uuid(maintenance.providerId)||!date(maintenance.from)||!date(maintenance.to)||asOf<maintenance.from||maintenance.to<asOf))return fail('contrat_maintenance');
 const next={open:'assigned',assigned:'resolved',resolved:'closed'}[ticket.state];
 if(!scope(proposed)||proposed.ticketId!==ticket.id||proposed.ticketVersion!==ticket.version||proposed.nextState!==next||!next||proposed.policyId!==policy.id||proposed.policyVersion!==policy.version||proposed.authorId===actor.userId||proposed.approverId===actor.userId||!str(proposed.evidence)||!str(proposed.reason))return fail('transition_ou_preuve');
 if(ticket.kind==='HSE'&&proposed.nextState==='closed'&&proposed.hseReviewApproved!==true)return fail('revue_hse');
 return {ok:true,decision:'intervention_a_revoir',nextState:next,overdue:ticket.due<asOf&&ticket.state!=='closed',automaticActions:0};
}
