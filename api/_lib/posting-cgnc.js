// Plan CGNC seulement ; validation humaine et écriture durable distinctes.
// Aucune écriture automatique, aucun compte ni taux inventé.
import {createHash} from 'node:crypto';
import {validUuid,can} from './auth.js';
const present=v=>typeof v==='string'&&v.trim().length>0&&v.length<=200;
export function preparePosting(input={}){
  const errors=[],lines=Array.isArray(input.lines)?input.lines:[];
  if(!present(input.companyId))errors.push('societe_requise');
  if(!present(input.period))errors.push('periode_requise');
  if(input.periodStatus!=='Ouverte')errors.push(input.periodStatus==='Clôturée'?'periode_cloturee':'periode_non_prouvee');
  if(!present(input.documentRef))errors.push('piece_requise');
  if(!present(input.createdBy)||!present(input.approver))errors.push('acteurs_requis');
  if(input.createdBy&&input.approver&&String(input.createdBy).trim().toLowerCase()===String(input.approver).trim().toLowerCase())errors.push('separation_des_taches');
  if(input.currency!==undefined&&input.currency!=='MAD')errors.push('devise_a_arbitrer');
  if(lines.length<2||lines.length>500)errors.push('nombre_lignes_invalide');
  let debit=0n,credit=0n;
  for(const l of lines.slice(0,500)){
    if(!l||!present(l.account)){errors.push('compte_requis');continue;}
    if(!Number.isSafeInteger(l.debitCents)||!Number.isSafeInteger(l.creditCents)||l.debitCents<0||l.creditCents<0)errors.push('montants_centimes_requis');
    else if((l.debitCents===0)===(l.creditCents===0))errors.push('ligne_sens_unique_requis');
    else{debit+=BigInt(l.debitCents);credit+=BigInt(l.creditCents);}
  }
  if(debit!==credit||debit===0n)errors.push('ecriture_desequilibree');
  if(debit>BigInt(Number.MAX_SAFE_INTEGER)||credit>BigInt(Number.MAX_SAFE_INTEGER))errors.push('total_hors_precision');
  return{ok:errors.length===0,errors,debitCents:debit<=BigInt(Number.MAX_SAFE_INTEGER)?Number(debit):null,creditCents:credit<=BigInt(Number.MAX_SAFE_INTEGER)?Number(credit):null,status:'prepare_a_valider',writePerformed:false,postingPerformed:false};
}
// Ce contrat reçoit uniquement des objets chargés d'une source autoritative serveur.
// Jamais branché sur une requête client brute. Il ne persiste et ne poste rien.
export function prepareControlledPosting({actor,source,period,accounts,lines,expectedVersion}={}){
  const errors=[];
  if(!actor||!validUuid(actor.userId)||!validUuid(actor.companyId)||actor.product!=='business'||!can(actor.role,'approve'))errors.push('approbateur_refuse');
  if(!source||!validUuid(source.id)||!validUuid(source.createdBy)||source.companyId!==actor?.companyId||source.status!=='Validé'||!Number.isSafeInteger(source.version)||source.version<1||source.version!==expectedVersion)errors.push('source_non_prouvee');
  if(!period||period.companyId!==actor?.companyId||period.status!=='Ouverte')errors.push('periode_non_prouvee');
  if(!Array.isArray(accounts)||!Array.isArray(lines)||lines.some(l=>!l||accounts.filter(a=>a&&a.companyId===actor?.companyId&&a.code===l.account).length!==1||!accounts.some(a=>a&&a.companyId===actor?.companyId&&a.code===l.account&&a.active===true&&a.postable===true)))errors.push('compte_non_autorise');
  const plan=preparePosting({companyId:actor?.companyId,period:period?.code,periodStatus:period?.status,documentRef:source?.id,createdBy:source?.createdBy,approver:actor?.userId,currency:'MAD',lines});
  errors.push(...plan.errors);
  const ok=errors.length===0;
  // Stable pour une même pièce, indépendamment du montant et de la période proposés.
  const sourceKey=ok?createHash('sha256').update(JSON.stringify([actor.companyId,source.id])).digest('hex'):null;
  return{...plan,ok,errors,sourceKey,readyForHumanReview:ok,writePerformed:false,postingPerformed:false};
}
