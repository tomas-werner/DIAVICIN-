// Restitutions contrôlées sur objets autoritatifs. Aucun export externe, écriture ni envoi.
import {validUuid,can} from './auth.js';
import {KPI_DICTIONARY_VERSION,KPI_DICTIONARY_SHA256,KPI_CONTRACT_ROWS} from './kpi-contract-data.js';
const definitions=new Map(KPI_CONTRACT_ROWS.map(r=>[r[0],r]));
const fail=error=>({ok:false,error,writePerformed:false});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=250;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const month=v=>typeof v==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const versioned=(x,t)=>x&&x.companyId===t&&uuid(x.id)&&pos(x.version);
const approved=d=>d?.status==='Validé'&&uuid(d.ownerId)&&uuid(d.validatorId)&&d.ownerId!==d.validatorId;
const permitted=(actor,tenant,action)=>actor?.human===true&&actor.companyId===tenant&&actor.product==='business'&&uuid(actor.userId)&&can(actor.role,action);
const unique=(items,key)=>{if(!Array.isArray(items)||items.length>20000)return null;const m=new Map();for(const x of items){const k=key(x);if(!k||m.has(k))return null;m.set(k,x)}return m};
const safe=n=>n<=BigInt(Number.MAX_SAFE_INTEGER)&&n>=-BigInt(Number.MAX_SAFE_INTEGER);
const key=(code,scope,period)=>JSON.stringify([code,scope,period]);
function grantOk(grant,actor,tenant,asOf,scopeIds,codes,action){
 return versioned(grant,tenant)&&approved(grant)&&grant.active===true&&grant.userId===actor.userId&&date(grant.from)&&date(grant.to)&&grant.from<=asOf&&asOf<=grant.to&&Array.isArray(grant.scopeIds)&&scopeIds.every(s=>grant.scopeIds.includes(s))&&
 Array.isArray(grant.kpiCodes)&&codes.every(c=>grant.kpiCodes.includes(c))&&Array.isArray(grant.actions)&&grant.actions.includes(action);
}
export function prepareBiReport({tenant,actor,grant,query,snapshots,asOf}={}){
 if(!uuid(tenant)||!date(asOf)||!query||!['read','export'].includes(query.action)||!permitted(actor,tenant,query.action)||!month(query.period)||query.period>asOf.slice(0,7)||query.previousPeriod!==undefined&&(!month(query.previousPeriod)||query.previousPeriod>=query.period)||!Array.isArray(query.scopeIds)||!query.scopeIds.length||query.scopeIds.length>20||query.scopeIds.some(s=>!uuid(s))||new Set(query.scopeIds).size!==query.scopeIds.length||
 !Array.isArray(query.codes)||!query.codes.length||query.codes.length>192||query.codes.some(c=>!definitions.has(c))||new Set(query.codes).size!==query.codes.length||!grantOk(grant,actor,tenant,asOf,query.scopeIds,query.codes,query.action))return fail('requete_ou_droits');
 if(query.drilldown===true&&!grant.actions.includes('drilldown'))return fail('drilldown_refuse');
 const periods=[query.period,...(query.previousPeriod?[query.previousPeriod]:[])];
 const rows=unique(snapshots,s=>{
  if(!versioned(s,tenant)||!approved(s)||!query.codes.includes(s.kpiCode)||!query.scopeIds.includes(s.scopeId)||!periods.includes(s.period)||s.dictionaryVersion!==KPI_DICTIONARY_VERSION||s.dictionaryHash!==KPI_DICTIONARY_SHA256||
   !uuid(s.bindingId)||!pos(s.bindingVersion)||s.unit!==definitions.get(s.kpiCode)[3]||s.formula!==definitions.get(s.kpiCode)[2]||!date(s.measuredOn)||s.measuredOn>asOf||!['calcule','nd'].includes(s.measureStatus)||
   (s.measureStatus==='calcule'?(!finite(s.value)||!Array.isArray(s.sources)||!s.sources.length||s.sources.some(x=>!x||!str(x.sourceDigest)||!/^[a-f0-9]{64}$/.test(x.sourceDigest)||!uuid(x.batchId)||!pos(x.batchVersion))):s.value!==null||!str(s.reason)))return null;
  return key(s.kpiCode,s.scopeId,s.period);
 });
 if(!rows)return fail('snapshot_invalide_ou_duplique');
 const output=[];
 for(const scopeId of query.scopeIds)for(const code of query.codes){
  const cur=rows.get(key(code,scopeId,query.period)),prev=query.previousPeriod?rows.get(key(code,scopeId,query.previousPeriod)):null;
  const comparable=cur?.measureStatus==='calcule'&&prev?.measureStatus==='calcule'&&cur.bindingId===prev.bindingId&&cur.bindingVersion===prev.bindingVersion;
  const difference=comparable?cur.value-prev.value:null;
  output.push({code,scopeId,period:query.period,unit:definitions.get(code)[3],formula:definitions.get(code)[2],
   value:cur?.measureStatus==='calcule'?cur.value:null,status:cur?.measureStatus||'nd',reason:cur?cur.reason||null:'snapshot_absent',
   previous:prev?.measureStatus==='calcule'?prev.value:null,variation:finite(difference)?difference:null,comparisonReason:!query.previousPeriod?null:!comparable?'source_ou_mesure_non_comparable':finite(difference)?null:'precision',
   ...(query.drilldown===true&&cur?.sources?{sourceEvidence:cur.sources.map(s=>({batchId:s.batchId,batchVersion:s.batchVersion,sourceDigest:s.sourceDigest}))}:{})});
 }
 return {ok:true,reportType:'snapshots_par_perimetre',rows:output,aggregated:false,periods,exportAuthorized:query.action==='export',writePerformed:false};
}
const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
export function prepareBiCsv(input){
 if(input?.query?.action!=='export')return fail('export_refuse');
 const report=prepareBiReport(input);
 if(report?.ok!==true||report.exportAuthorized!==true||!Array.isArray(report.rows))return fail('export_refuse');
 const keys=['code','scopeId','period','unit','formula','value','status','reason','previous','variation','comparisonReason'];
 return {ok:true,csv:[keys.map(cell).join(';'),...report.rows.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\n'),writePerformed:false};
}
export function reviewControlling({tenant,actor,asOf,scopeId,grant,period,budget,actual,forecast,scenario}={}){
 if(!uuid(tenant)||!uuid(scopeId)||!date(asOf)||!month(period)||period>asOf.slice(0,7)||!permitted(actor,tenant,'read')||!grantOk(grant,actor,tenant,asOf,[scopeId],[],'controlling'))return fail('droits_controle');
 const source=d=>versioned(d,tenant)&&approved(d)&&d.scopeId===scopeId&&d.period===period&&d.currency==='MAD'&&str(d.evidenceRef)&&d.complete===true;
 if(!source(budget)||!source(actual)||actual.postedLedgerOnly!==true||actual.reconciled!==true)return fail('budget_reel_source');
 const lineKey=l=>l&&str(l.projectId)&&str(l.costCenterId)&&str(l.accountCode)&&['revenue','cost'].includes(l.kind)&&nat(l.amountCents)?JSON.stringify([l.projectId,l.costCenterId,l.accountCode,l.kind]):null;
 const b=unique(budget.lines,lineKey),x=unique(actual.lines,lineKey);
 if(!b||!x||b.size!==x.size||[...b.keys()].some(k=>!x.has(k)))return fail('perimetres_budget_reel_non_comparables');
 let f=null;
 if(forecast||scenario){
  if(!source(forecast)||forecast.actualId!==actual.id||forecast.actualVersion!==actual.version||forecast.budgetId!==budget.id||forecast.budgetVersion!==budget.version||!source(scenario)||scenario.forecastId!==forecast.id||scenario.forecastVersion!==forecast.version||!str(scenario.assumptions))return fail('scenario_source');
  f=unique(scenario.lines,lineKey);if(!f||f.size!==x.size||[...x.keys()].some(k=>!f.has(k)))return fail('scenario_perimetre');
 }
 let br=0n,bc=0n,ar=0n,ac=0n,fr=0n,fc=0n;const lines=[];
 for(const [k,l] of b){
  const current=x.get(k),future=f?.get(k),bv=BigInt(l.amountCents),av=BigInt(current.amountCents),fv=future?BigInt(future.amountCents):0n;
  if(l.kind==='revenue'){br+=bv;ar+=av;fr+=fv}else{bc+=bv;ac+=av;fc+=fv}
  lines.push({projectId:l.projectId,costCenterId:l.costCenterId,accountCode:l.accountCode,kind:l.kind,budgetCents:l.amountCents,actualCents:current.amountCents,varianceCents:Number(av-bv),forecastRemainingCents:future?.amountCents??null});
 }
 const vals=[br,bc,ar,ac,br-bc,ar-ac,ar-ac-br+bc,...(f?[fr,fc,ar+fr,ac+fc,ar+fr-ac-fc]:[])];
 if(vals.some(n=>!safe(n)))return fail('precision_controle');
 return {ok:true,lines,budgetMarginCents:Number(br-bc),actualMarginCents:Number(ar-ac),marginVarianceCents:Number(ar-ac-br+bc),
  projectedMarginCents:f?Number(ar+fr-ac-fc):null,projectedRevenueCents:f?Number(ar+fr):null,projectedCostCents:f?Number(ac+fc):null,assumptions:f?scenario.assumptions:null,writePerformed:false};
}
export function reviewStatementMetrics({tenant,actor,grant,scopeId,asOf,period,source}={}){
 if(!uuid(tenant)||!uuid(scopeId)||!date(asOf)||!month(period)||period>asOf.slice(0,7)||!permitted(actor,tenant,'read')||!grantOk(grant,actor,tenant,asOf,[scopeId],[],'controlling'))return fail('droits_etats');
 if(!versioned(source,tenant)||!approved(source)||source.scopeId!==scopeId||source.period!==period||source.currency!=='MAD'||source.postedLedgerOnly!==true||source.reconciled!==true||!str(source.accountMappingEvidence)||!str(source.cashMappingEvidence))return fail('sources_etats');
 const keys=['assetsCents','liabilitiesEquityCents','revenueCents','costCents','openingCashCents','cashInCents','cashOutCents','closingCashCents','inventoryCents','receivablesCents','payablesCents','plannedValueCents','earnedValueCents','actualCostCents'];
 if(keys.some(k=>!nat(source[k])))return fail('mesures_nd');
 if(source.assetsCents!==source.liabilitiesEquityCents||BigInt(source.openingCashCents)+BigInt(source.cashInCents)-BigInt(source.cashOutCents)!==BigInt(source.closingCashCents))return fail('etats_non_rapproches');
 const bfr=BigInt(source.inventoryCents)+BigInt(source.receivablesCents)-BigInt(source.payablesCents);if(!safe(bfr))return fail('precision_etats');
 return {ok:true,assetsCents:source.assetsCents,profitCents:source.revenueCents-source.costCents,closingCashCents:source.closingCashCents,bfrCents:Number(bfr),spi:source.plannedValueCents===0?null:source.earnedValueCents/source.plannedValueCents,cpi:source.actualCostCents===0?null:source.earnedValueCents/source.actualCostCents,writePerformed:false};
}
