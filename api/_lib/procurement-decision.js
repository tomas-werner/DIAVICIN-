// Revue des données de référence et de la proposition d'engagement. Aucune écriture.
import {validUuid,can} from './auth.js';
const fail=error=>({ok:false,error});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.length>0&&v.length<=120&&v===v.trim();
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const actorOk=(a,t)=>a?.human===true&&a.product==='business'&&a.companyId===t&&uuid(a.userId)&&can(a.role,'approve');
const approved=d=>d?.status==='Validé'&&uuid(d.authorId)&&uuid(d.approverId)&&d.authorId!==d.approverId;
const versioned=(d,t)=>d&&str(d.id)&&pos(d.version)&&d.companyId===t;
const unique=(items,key)=>{
 if(!Array.isArray(items))return null;const m=new Map();
 for(const x of items){const k=key(x);if(!k||m.has(k))return null;m.set(k,x)}return m;
};
const dimKey=x=>JSON.stringify([x?.projectId,x?.costCenterId,x?.accountCode,x?.period]);
const dimension=x=>x&&str(x.projectId)&&str(x.costCenterId)&&str(x.accountCode)&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x.period);
const active=(d,t)=>versioned(d,t)&&approved(d)&&d.active===true;
function refs(master,tenant){
 if(!master)return null;
 const parties=unique(master.parties,x=>versioned(x,tenant)?x.id:null),items=unique(master.items,x=>versioned(x,tenant)?x.id:null),tariffs=unique(master.tariffs,x=>versioned(x,tenant)?x.id:null);
 return parties&&items&&tariffs?{parties,items,tariffs}:null;
}
const matches=(x,y)=>x.itemId===y.itemId&&x.itemVersion===y.itemVersion&&x.unit===y.unit&&x.quantity===y.quantity;
function refLine(l,m,tenant,party,asOf,direction){
 if(!l||!str(l.id)||!str(l.itemId)||!pos(l.itemVersion)||!str(l.unit)||!pos(l.quantity)||!nat(l.unitNetCents)||!nat(l.taxCents)||!nat(l.totalCents))return false;
 const item=m.items.get(l.itemId),tariff=m.tariffs.get(l.tariffId);
 if(!active(item,tenant)||item.version!==l.itemVersion||item.unit!==l.unit||!active(tariff,tenant)||tariff.version!==l.tariffVersion||
 tariff.partyId!==party.id||tariff.partyVersion!==party.version||tariff.itemId!==item.id||tariff.itemVersion!==item.version||tariff.currency!=='MAD'||tariff.direction!==direction||tariff.unitNetCents!==l.unitNetCents||!date(tariff.from)||!date(tariff.to)||tariff.from>asOf||asOf>tariff.to)return false;
 return BigInt(l.quantity)*BigInt(l.unitNetCents)+BigInt(l.taxCents)===BigInt(l.totalCents);
}
export function reviewTradeMaster({tenant,actor,partyId,partyVersion,lines,asOf,direction,master}={}){
 if(!uuid(tenant)||!date(asOf)||!actorOk(actor,tenant)||!['sales','purchase'].includes(direction))return fail('contexte');
 const m=refs(master,tenant),party=m?.parties.get(partyId),kind=direction==='purchase'?'supplier':'customer';
 if(!m||!active(party,tenant)||party.version!==partyVersion||!(party.kind===kind||party.kind==='both'))return fail('tiers');
 if(!Array.isArray(lines)||lines.length===0||!unique(lines,l=>l?.id)||!lines.every(l=>refLine(l,m,tenant,party,asOf,direction)))return fail('article_tarif_version_montant');
 return {ok:true,decision:'references_a_revoir',automaticActions:0};
}
export function reviewPurchaseDecision({tenant,actor,asOf,request,offers,chosen,policy,master,budgets,commitments}={}){
 if(!uuid(tenant)||!date(asOf)||!actorOk(actor,tenant)||!versioned(request,tenant)||!approved(request)||request.authorId===actor.userId||request.approverId===actor.userId||
 !date(request.date)||request.date>asOf||request.currency!=='MAD')return fail('demande_ou_acteur');
 if(!active(policy,tenant)||!date(policy.from)||!date(policy.to)||asOf<policy.from||asOf>policy.to||!pos(policy.minimumOffers)||!nat(policy.maximumCommitmentCents)||policy.approverId===actor.userId)return fail('politique_non_approuvee');
 if(!Array.isArray(request.lines)||!request.lines.length||request.lines.length>500)return fail('lignes_demande');
 const requested=unique(request.lines,l=>l&&str(l.id)&&str(l.itemId)&&pos(l.itemVersion)&&str(l.unit)&&pos(l.quantity)&&dimension(l.budget)?l.id:null);
 if(!requested)return fail('ligne_demande_invalide');
 const byOffer=unique(offers,o=>versioned(o,tenant)?o.id:null);
 if(!byOffer||byOffer.size<policy.minimumOffers||byOffer.size>200)return fail('nombre_offres');
 const suppliers=new Set();
 for(const offer of offers){
  if(!approved(offer)||offer.authorId===actor.userId||offer.approverId===actor.userId||offer.requestId!==request.id||offer.requestVersion!==request.version||offer.currency!=='MAD'||!date(offer.date)||!date(offer.expires)||offer.date<request.date||offer.date>asOf||offer.expires<asOf||suppliers.has(offer.partyId))return fail('offres_source_date_ou_doublon');
  suppliers.add(offer.partyId);
  if(!reviewTradeMaster({tenant,actor,partyId:offer.partyId,partyVersion:offer.partyVersion,lines:offer.lines,asOf,direction:'purchase',master}).ok)return fail('reference_offre');
  const source=unique(offer.lines,l=>str(l.requestLineId)?l.requestLineId:null);
  if(!source||source.size!==requested.size||[...requested].some(([id,l])=>!source.has(id)||!matches(l,source.get(id))))return fail('offres_non_comparables');
 }
 const selected=byOffer.get(chosen?.id);
 if(!selected||selected.version!==chosen.version||chosen.actorId!==actor.userId||!str(chosen.reason)||chosen.policyId!==policy.id||chosen.policyVersion!==policy.version)return fail('choix_humain_ou_version');
 const ledger=unique(budgets,b=>active(b,tenant)&&b.currency==='MAD'&&dimension(b)&&nat(b.approvedCents)?dimKey(b):null);
 const existing=unique(commitments,c=>versioned(c,tenant)&&approved(c)&&dimension(c)&&c.currency==='MAD'&&pos(c.amountCents)&&['engagé','consommé','libéré'].includes(c.state)&&str(c.orderId)&&str(c.lineId)?JSON.stringify([c.orderId,c.lineId]):null);
 if(!ledger||!existing)return fail('budget_ou_engagement_invalide');
 const used=new Map(),future=new Map();
 for(const c of commitments){
  const k=dimKey(c),b=ledger.get(k);if(!b||c.budgetId!==b.id||c.budgetVersion!==b.version)return fail('engagement_budget_version');
  if(c.state!=='libéré')used.set(k,(used.get(k)||0n)+BigInt(c.amountCents));
 }
 let total=0n;
 for(const l of selected.lines){
  const req=requested.get(l.requestLineId),k=dimKey(req.budget),b=ledger.get(k);
  if(!b||req.budget.id!==b.id||req.budget.version!==b.version||b.period!==asOf.slice(0,7))return fail('budget_source_version_periode');
  const amount=BigInt(l.totalCents);total+=amount;future.set(k,(future.get(k)||0n)+amount);
 }
 if(total>BigInt(policy.maximumCommitmentCents)||total>BigInt(Number.MAX_SAFE_INTEGER))return fail('seuil_autorisation');
 const review=[];
 for(const [k,n] of future){
  const b=ledger.get(k),available=BigInt(b.approvedCents)-(used.get(k)||0n);
  if(n>available)return fail('budget_insuffisant');
  review.push({budgetId:b.id,budgetVersion:b.version,amountCents:Number(n),remainingCents:Number(available-n)});
 }
 return {ok:true,decision:'proposition_engagement_a_valider',requestId:request.id,requestVersion:request.version,offerId:selected.id,offerVersion:selected.version,policyId:policy.id,policyVersion:policy.version,totalCents:Number(total),budgetReview:review,automaticActions:0};
}
