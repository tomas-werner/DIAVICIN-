// Contrat de revue d'une chaîne commerciale ou d'achat. Pas d'API ni d'exécution financière.
// Les documents, identités et versions doivent être lus par le serveur, jamais crus sur parole.
import {validUuid,can} from './auth.js';
const kinds={sales:['quote','order','delivery','invoice','payment'],purchase:['order','receipt','invoice','payment']};
const fail=error=>({ok:false,error});
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nonneg=n=>Number.isSafeInteger(n)&&n>=0;
const str=v=>typeof v==='string'&&v.length>0&&v.length<=120&&v===v.trim();
const canonicalUuid=v=>validUuid(v)&&v===v.toLowerCase();
const live=d=>d?.status==='Validé'&&canonicalUuid(d.authorId)&&canonicalUuid(d.approverId)&&d.authorId!==d.approverId;
const inc=(m,k,n)=>m.set(k,(m.get(k)||0n)+BigInt(n));
const scoped=(d,tenant,party,currency,direction)=>d&&d.companyId===tenant&&d.partyId===party&&d.currency===currency&&d.direction===direction&&str(d.id)&&pos(d.version);
const actorOk=(a,t)=>a?.human===true&&a.product==='business'&&a.companyId===t&&canonicalUuid(a.userId)&&can(a.role,'approve');
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const totalSafe=n=>n<=BigInt(Number.MAX_SAFE_INTEGER);
function linesOf(d){
 if(!Array.isArray(d.lines)||d.lines.length===0||d.lines.length>500)return null;
 const m=new Map();let total=0n;
 for(const l of d.lines){
  if(!l||!str(l.id)||m.has(l.id)||!str(l.itemId)||!str(l.unit)||!pos(l.quantity)||!nonneg(l.unitNetCents)||!nonneg(l.taxCents)||!nonneg(l.totalCents))return null;
  const gross=BigInt(l.quantity)*BigInt(l.unitNetCents)+BigInt(l.taxCents);
  if(gross!==BigInt(l.totalCents))return null;
  m.set(l.id,l);total+=gross;
 }
 return totalSafe(total)&&nonneg(d.totalCents)&&total===BigInt(d.totalCents)?m:null;
}
export function reviewTradeChain({direction,docs,actor,companyId,partyId,currency,asOf}={}){
 if(!Object.hasOwn(kinds,direction)||!canonicalUuid(companyId)||!canonicalUuid(partyId)||currency!=='MAD'||!date(asOf)||!actorOk(actor,companyId))return fail('contexte_ou_acteur');
 if(!Array.isArray(docs)||docs.length===0||docs.length>1000)return fail('documents_invalides');
 const allowed=kinds[direction],byId=new Map(),byKind=new Map(allowed.map(k=>[k,[]])),allLines=new Map();
 for(const d of docs){
  if(!scoped(d,companyId,partyId,currency,direction)||!allowed.includes(d.kind)||!live(d)||!date(d.date)||d.date>asOf||byId.has(d.id))return fail('document_portee_statut_version_ou_doublon');
  if(d.approverId===actor.userId||d.authorId===actor.userId)return fail('revue_independante');
  byId.set(d.id,d);byKind.get(d.kind).push(d);
  if(d.kind!=='payment'){const l=linesOf(d);if(!l)return fail('lignes_ou_totaux_invalides');allLines.set(d.id,l)}
  else if(!pos(d.totalCents)||!str(d.settlementRef)||d.lines!==undefined)return fail('reglement_invalide');
 }
 const orders=byKind.get('order'),quotes=byKind.get('quote')||[];
 if(orders.length!==1||direction==='sales'&&quotes.length!==1)return fail('racine_ambiguë');
 const root=orders[0]; const movementKind=direction==='sales'?'delivery':'receipt';
 const parentKind={order:'quote',[movementKind]:'order',invoice:movementKind,payment:'invoice'};
 const usage=new Map(),taxUsage=new Map(),paymentUsage=new Map(),settlementRefs=new Set();
 const parentOf=d=>{const p=byId.get(d.parentId);return p&&p.kind===parentKind[d.kind]&&p.version===d.parentVersion&&p.date<=d.date?p:null};
 for(const d of docs){
  if(d.kind==='quote'||direction==='purchase'&&d.kind==='order'){
   if(d.parentId!==undefined||d.parentVersion!==undefined)return fail('racine_avec_parent');continue;
  }
  const p=parentOf(d);if(!p)return fail('parent_type_version_date');
  if(d.kind==='payment'){
   if(settlementRefs.has(d.settlementRef))return fail('reglement_doublon');settlementRefs.add(d.settlementRef);
   inc(paymentUsage,p.id,d.totalCents);if(paymentUsage.get(p.id)>BigInt(p.totalCents))return fail('surreglement');continue;
  }
  for(const l of allLines.get(d.id).values()){
   const parent=allLines.get(p.id).get(l.parentLineId);
   if(!parent||parent.itemId!==l.itemId||parent.unit!==l.unit||parent.unitNetCents!==l.unitNetCents)return fail('ligne_source_ou_prix');
   const key=JSON.stringify([p.id,parent.id]);inc(usage,key,l.quantity);inc(taxUsage,key,l.taxCents);
   if(usage.get(key)>BigInt(parent.quantity)||taxUsage.get(key)>BigInt(parent.taxCents))return fail('quantite_ou_taxe_excedentaire');
   if(usage.get(key)===BigInt(parent.quantity)&&taxUsage.get(key)!==BigInt(parent.taxCents))return fail('taxe_totale_non_reconciliee');
  }
 }
 const sum=kind=>(byKind.get(kind)||[]).reduce((n,d)=>n+BigInt(d.totalCents),0n);
 const moved=sum(movementKind),invoiced=sum('invoice'),paid=sum('payment');
 if([moved,invoiced,paid].some(n=>!totalSafe(n))||paid>invoiced||invoiced>moved||moved>BigInt(root.totalCents))return fail('totaux_chaine_invalides');
 return {ok:true,decision:'proposition_revue_humaine',orderCents:root.totalCents,movedCents:Number(moved),invoicedCents:Number(invoiced),paidCents:Number(paid),
  pendingMovementCents:root.totalCents-Number(moved),pendingInvoiceCents:Number(moved-invoiced),pendingPaymentCents:Number(invoiced-paid),
  evidence:docs.map(d=>({kind:d.kind,id:d.id,version:d.version})),automaticActions:0};
}
