// Contrat de référentiel immobilier et transfert de revendication, sans accès DB.
import {validUuid,can} from './auth.js';
const fail=error=>({ok:false,error});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=120&&v.normalize('NFC')===v;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const versioned=(x,t)=>x&&x.companyId===t&&uuid(x.id)&&pos(x.version);
const approved=x=>x?.status==='Validé'&&uuid(x.authorId)&&uuid(x.approverId)&&x.authorId!==x.approverId;
const actorOk=(a,t)=>a?.human===true&&a.product==='business'&&a.companyId===t&&uuid(a.userId)&&can(a.role,'approve');
const parents={land:null,program:'land',building:'program',level:'building',unit:'level'};
const normalized=v=>v.normalize('NFC').toLocaleUpperCase('fr-FR');
export function inspectRealEstateHierarchy({tenant,nodes}={}){
 if(!uuid(tenant)||!Array.isArray(nodes)||!nodes.length||nodes.length>10000)return fail('referentiel_invalide');
 const byId=new Map(),businessKeys=new Set(),recordIds=new Set();
 for(const x of nodes){
  if(!versioned(x,tenant)||!approved(x)||!Object.hasOwn(parents,x.kind)||!str(x.code)||byId.has(x.id)||!uuid(x.recordId)||recordIds.has(x.recordId))return fail('identite_ou_version');
  byId.set(x.id,x);recordIds.add(x.recordId);
  if(x.kind==='land'&&(!str(x.titleRef)||x.parentId!==undefined||x.parentVersion!==undefined))return fail('titre_ou_racine');
  if(x.kind==='unit'&&(!['draft','available','reserved','vefa','sold','unavailable'].includes(x.availability)||!pos(x.surfaceCm2)||!nat(x.priceCents)||x.currency!=='MAD'))return fail('lot_surface_prix_statut');
  const key=JSON.stringify([x.kind,x.kind==='land'?null:x.parentId,normalized(x.kind==='land'?x.titleRef:x.code)]);
  if(businessKeys.has(key))return fail('reference_deja_utilisee');businessKeys.add(key);
 }
 for(const x of nodes){
  if(x.kind==='land')continue;
  const p=byId.get(x.parentId);
  if(!p||p.kind!==parents[x.kind]||p.version!==x.parentVersion)return fail('parent_type_version');
 }
 const counts=Object.fromEntries(Object.keys(parents).map(k=>[k,nodes.filter(x=>x.kind===k).length]));
 return {ok:true,counts,unitIds:nodes.filter(x=>x.kind==='unit').map(x=>x.id),automaticActions:0};
}
export function prepareReservationToVefa({tenant,actor,asOf,nodes,unitId,reservation,vefa,claim,policy,proof}={}){
 if(!actorOk(actor,tenant)||!date(asOf)||!inspectRealEstateHierarchy({tenant,nodes}).ok)return fail('contexte_referentiel');
 const unit=nodes.find(x=>x.id===unitId&&x.kind==='unit');
 if(!unit||unit.availability!=='reserved'||!pos(unit.priceCents))return fail('lot_non_reserve');
 if(!versioned(reservation,tenant)||!approved(reservation)||reservation.module!=='ventes'||reservation.form!=='Contrats de réservation'||
 !versioned(vefa,tenant)||!approved(vefa)||vefa.module!=='ventes'||vefa.form!=='VEFA & jalons'||reservation.id===vefa.id||reservation.id===unit.recordId||vefa.id===unit.recordId||
 [reservation.authorId,reservation.approverId,vefa.authorId,vefa.approverId].includes(actor.userId))return fail('pieces_ou_revue_independante');
 if(!uuid(reservation.buyerId)||vefa.buyerId!==reservation.buyerId||reservation.unitId!==unit.id||vefa.unitId!==unit.id||reservation.unitVersion!==unit.version||vefa.unitVersion!==unit.version||
 vefa.reservationId!==reservation.id||vefa.reservationVersion!==reservation.version||reservation.currency!=='MAD'||vefa.currency!=='MAD'||reservation.priceCents!==unit.priceCents||vefa.priceCents!==unit.priceCents)return fail('acquereur_lot_prix_version');
 if(!claim||claim.companyId!==tenant||claim.lotId!==unit.recordId||claim.recordId!==reservation.id||!pos(claim.version))return fail('revendication_non_detenue');
 if(!versioned(policy,tenant)||!approved(policy)||policy.active!==true||policy.action!=='reservation_to_vefa'||!date(policy.from)||!date(policy.to)||asOf<policy.from||asOf>policy.to)return fail('politique_non_approuvee');
 if(!versioned(proof,tenant)||!approved(proof)||proof.action!=='reservation_to_vefa'||proof.policyId!==policy.id||proof.policyVersion!==policy.version||proof.unitId!==unit.id||proof.unitVersion!==unit.version||proof.reservationId!==reservation.id||proof.reservationVersion!==reservation.version||
 proof.vefaId!==vefa.id||proof.vefaVersion!==vefa.version||proof.reviewerId!==actor.userId||!str(proof.evidenceRef)||!date(proof.reviewDate)||proof.reviewDate>asOf||proof.reviewDate<policy.from||!str(proof.reason))return fail('preuve_validation_manquante');
 return {ok:true,decision:'proposition_transfert_atomique_a_valider',lotRecordId:unit.recordId,unitId:unit.id,unitVersion:unit.version,oldRecordId:reservation.id,oldVersion:reservation.version,newRecordId:vefa.id,newVersion:vefa.version,claimVersion:claim.version,policyVersion:policy.version,proofId:proof.id,proofVersion:proof.version,
   transaction:{reservationStatus:'Clôturé',unitAvailability:'vefa',claimOwner:vefa.id,releaseClaim:false},automaticActions:0};
}
