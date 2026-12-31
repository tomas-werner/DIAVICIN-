// Préparation de rapprochements et trésorerie sur objets autoritatifs fictifs.
// Aucun appel bancaire, dépôt fiscal, écriture/lettrage/envoi automatique.
import {createHash} from 'node:crypto';
import {validUuid,can} from './auth.js';
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const money=v=>Number.isSafeInteger(v)&&v>=0;
const currency=v=>typeof v==='string'&&/^[A-Z]{3}$/.test(v);
const text=v=>typeof v==='string'&&v.trim()!==''&&v.length<=200;
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const denied=error=>({ok:false,error,writePerformed:false,automaticAction:false});
const context=c=>c&&validUuid(c.companyId)&&validUuid(c.accountId)&&currency(c.currency);
const same=(c,x)=>x?.companyId===c.companyId&&x?.accountId===c.accountId&&x?.currency===c.currency;
const move=x=>x&&text(x.externalRef)&&date(x.date)&&money(x.amountCents)&&x.amountCents>0&&['in','out'].includes(x.direction);
const signed=x=>BigInt(x.amountCents)*(x.direction==='in'?1n:-1n);
const safe=x=>x<=BigInt(Number.MAX_SAFE_INTEGER)&&x>=BigInt(Number.MIN_SAFE_INTEGER);
export function prepareStatement({scope,fileSha256,periodStart,periodEnd,openingCents,closingCents,lines,existing=[]}={}){
 if(!context(scope)||typeof fileSha256!=='string'||!/^[a-f0-9]{64}$/.test(fileSha256)||!date(periodStart)||!date(periodEnd)||periodStart>periodEnd||!Number.isSafeInteger(openingCents)||!Number.isSafeInteger(closingCents)||!Array.isArray(lines)||lines.length>10000||!Array.isArray(existing)||existing.length>100000)return denied('releve_incomplet');
 const fingerprint=l=>hash([scope.companyId,scope.accountId,scope.currency,l.externalRef.trim()]);
 const detail=l=>hash([l.date,l.direction,l.amountCents]);
 const seen=new Map(),rows=[];let total=0n,newCount=0,duplicates=0;
 for(const old of existing){
  if(!same(scope,old)||!move(old))return denied('reference_externe_invalide');
  const key=fingerprint(old),signature=detail(old);
  if(seen.has(key)&&seen.get(key)!==signature)return denied('historique_reference_ambigu');
  seen.set(key,signature);
 }
 const uniqueInStatement=new Set();
 for(const l of lines){
  if(!same(scope,l)||!move(l)||l.date<periodStart||l.date>periodEnd)return denied('mouvement_hors_perimetre');
  const key=fingerprint(l),signature=detail(l);
  if(seen.has(key)&&seen.get(key)!==signature)return denied('reference_bancaire_conflit');
  const duplicate=seen.has(key);
  if(duplicate)duplicates++;else {seen.set(key,signature);newCount++;}
  // Relevé rechargé : totaux vérifiés sur les mouvements uniques DU relevé,
  // sans comptabiliser deux fois des occurrences similaires.
  if(!uniqueInStatement.has(key)){uniqueInStatement.add(key);total+=signed(l);}
  rows.push({fingerprint:key,status:duplicate?'doublon_a_verifier':'a_valider'});
 }
 const expected=BigInt(openingCents)+total;
 if(!safe(total)||!safe(expected))return denied('montant_hors_precision');
 const delta=BigInt(closingCents)-expected;if(!safe(delta))return denied('montant_hors_precision');
 return {ok:delta===0n,scope:{companyId:scope.companyId,accountId:scope.accountId,currency:scope.currency},statementFingerprint:hash([scope.companyId,scope.accountId,scope.currency,fileSha256]),rows,unique:uniqueInStatement.size,newCount,duplicates,netCents:Number(total),expectedClosingCents:Number(expected),differenceCents:Number(delta),status:delta===0n?'a_valider':'ecart_a_expliquer',writePerformed:false,automaticAction:false};
}
export function prepareBankAllocation({actor,scope,bank,books,allocations,policy}={}){
 if(!actor||actor.human!==true||actor.product!=='business'||!can(actor.role,'create')||!validUuid(actor.userId)||!context(scope)||actor.companyId!==scope.companyId)return denied('acteur_ou_tenant_refuse');
 if(!same(scope,bank)||!validUuid(bank.id)||!move(bank)||bank.status!=='Validé'||!money(bank.availableCents)||bank.availableCents>bank.amountCents)return denied('mouvement_bancaire_non_prouve');
 if(!policy||policy.companyId!==scope.companyId||policy.confirmed!==true||!Number.isSafeInteger(policy.maxDays)||policy.maxDays<0||policy.maxDays>366||typeof policy.allowPartial!=='boolean')return denied('politique_non_confirmee');
 if(!Array.isArray(books)||!Array.isArray(allocations)||allocations.length===0||allocations.length>500)return denied('allocations_invalides');
 const used=new Set();let sum=0n;const proposals=[];
 for(const a of allocations){
  if(!a||!validUuid(a.bookId)||used.has(a.bookId)||!money(a.amountCents)||a.amountCents===0)return denied('allocation_dupliquee_ou_invalide');
  const candidates=books.filter(b=>b?.id===a.bookId);
  if(candidates.length!==1)return denied('ecriture_absente_ou_ambigue');
  const b=candidates[0];
  if(!same(scope,b)||!move(b)||b.postingProven!==true||b.direction!==bank.direction||!money(b.availableCents)||b.availableCents>b.amountCents||a.amountCents>b.availableCents)return denied('ecriture_hors_perimetre_ou_solde_insuffisant');
  if(Math.abs(Date.parse(b.date)-Date.parse(bank.date))/86400000>policy.maxDays)return denied('date_hors_tolerance');
  used.add(a.bookId);sum+=BigInt(a.amountCents);proposals.push({bookId:a.bookId,amountCents:a.amountCents});
 }
 if(sum>BigInt(bank.availableCents))return denied('surallocation_banque');
 const remaining=BigInt(bank.availableCents)-sum;
 if(remaining!==0n&&!policy.allowPartial)return denied('rapprochement_partiel_non_autorise');
 return {ok:true,bankId:bank.id,allocations:proposals,matchedCents:Number(sum),remainingCents:Number(remaining),status:'proposition_a_valider',writePerformed:false,automaticAction:false};
}
export function prepareTaxDossier({actor,companyId,periodStart,periodEnd,dueDate,obligation,ruleset,evidence,amountCents}={}){
 if(!actor||actor.human!==true||!can(actor.role,'create')||actor.product!=='business'||!validUuid(actor.userId)||!validUuid(companyId)||actor.companyId!==companyId)return denied('acteur_ou_tenant_refuse');
 if(!text(obligation)||!date(periodStart)||!date(periodEnd)||periodStart>periodEnd||!date(dueDate)||dueDate<periodEnd||!money(amountCents))return denied('dossier_fiscal_incomplet');
 if(!ruleset||ruleset.companyId!==companyId||ruleset.jurisdiction!=='MA'||ruleset.confirmed!==true||!text(ruleset.version)||!text(ruleset.sourceRef)||!validUuid(ruleset.approvedBy)||!date(ruleset.validFrom)||!date(ruleset.validTo)||ruleset.validFrom>periodStart||ruleset.validTo<periodEnd)return denied('regle_fiscale_non_confirmee');
 if(!Array.isArray(evidence)||!evidence.length||evidence.some(e=>!e||e.companyId!==companyId||!validUuid(e.id)||e.status!=='Validé')||new Set(evidence.map(e=>e.id)).size!==evidence.length)return denied('pieces_non_prouvees');
 return {ok:true,obligation,periodStart,periodEnd,dueDate,amountCents,ruleVersion:ruleset.version,evidenceCount:evidence.length,status:'prepare_a_valider',filed:false,paid:false,automaticAction:false,writePerformed:false};
}
export function prepareCashForecast({scope,asOf,openingCents=null,flows}={}){
 if(!context(scope)||!date(asOf)||!(openingCents===null||Number.isSafeInteger(openingCents))||!Array.isArray(flows)||flows.length>10000)return denied('prevision_incomplete');
 const buckets=Array.from({length:15},(_,i)=>({label:i===0?'retard':i===14?'au_dela':'S+'+i,inCents:0n,outCents:0n,realizedCents:0n,unknown:0}));
 const seen=new Set(),sources=new Set(),realized=new Map();let unknown=0;
 for(const f of flows){
  if(!same(scope,f)||!validUuid(f.id)||!validUuid(f.sourceId)||!date(f.date)||!['forecast','realized'].includes(f.kind)||!['in','out'].includes(f.direction))return denied('flux_hors_perimetre');
  if(seen.has(f.id)||sources.has(f.sourceId+'|'+f.kind))return denied('flux_duplique');
  if(f.amountCents!==null&&f.amountCents!==undefined&&!money(f.amountCents))return denied('montant_flux_invalide');
  if(f.kind==='realized'&&f.date>asOf)return denied('realise_futur_invalide');
  seen.add(f.id);sources.add(f.sourceId+'|'+f.kind);if(f.kind==='realized')realized.set(f.sourceId,f);
 }
 for(const f of flows){
  const days=(Date.parse(f.date)-Date.parse(asOf))/86400000,idx=days<0?0:days>=91?14:Math.floor(days/7)+1,b=buckets[idx];
  if(!money(f.amountCents)){b.unknown++;unknown++;continue;}
  if(f.kind==='realized'){b.realizedCents+=signed(f);continue;}
  // Solde prévisionnel résiduel après encaissement partiel (ou décaissement partiel).
  // Les réalisés sont déjà compris dans le solde d'ouverture et affichés séparément.
  const actual=realized.get(f.sourceId);
  if(actual&&actual.direction!==f.direction)return denied('sens_provision_realise_incoherent');
  if(actual&&!money(actual.amountCents)){b.unknown++;unknown++;continue;}
  const residual=BigInt(Math.max(0,f.amountCents-(actual?.amountCents||0)));
  if(f.direction==='in')b.inCents+=residual;else b.outCents+=residual;
 }
 let cumul=openingCents===null?null:BigInt(openingCents),rows=[];
 for(const b of buckets){
  if(!safe(b.inCents)||!safe(b.outCents)||!safe(b.realizedCents))return denied('montant_hors_precision');
  const net=b.inCents-b.outCents;if(cumul!==null&&b.unknown===0)cumul+=net;else cumul=null;
  if(!safe(net)||cumul!==null&&!safe(cumul))return denied('montant_hors_precision');
  rows.push({label:b.label,inCents:Number(b.inCents),outCents:Number(b.outCents),realizedCents:Number(b.realizedCents),netCents:b.unknown?null:Number(net),projectedBalanceCents:cumul===null?null:Number(cumul),unknown:b.unknown});
 }
 return {ok:true,rows,unknown,openingCents,status:unknown||openingCents===null?'incomplet_nd':'projection_a_valider',writePerformed:false,automaticAction:false};
}
