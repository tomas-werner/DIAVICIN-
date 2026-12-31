// Préparation de mesures sources contrôlées ; ce module ne persiste ni n'envoie aucune alerte.
import {createHash} from 'node:crypto';
import {KPI_DICTIONARY_VERSION,KPI_DICTIONARY_SHA256,KPI_CONTRACT_ROWS} from './kpi-contract-data.js';
import {recordContract} from './record-contract.js';
import {validUuid,can} from './auth.js';
const definitions=new Map(KPI_CONTRACT_ROWS.map(r=>[r[0],r]));
const fail=error=>({ok:false,error,alertSent:false,writePerformed:false});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=250;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const approved=x=>x?.status==='Validé'&&uuid(x.ownerId)&&uuid(x.validatorId)&&x.ownerId!==x.validatorId;
const actorOk=(a,t)=>a?.human===true&&a.product==='business'&&a.companyId===t&&uuid(a.userId)&&can(a.role,'approve');
const versioned=(x,t)=>x&&x.companyId===t&&uuid(x.id)&&pos(x.version);
const finite=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=Number.MAX_SAFE_INTEGER;
const scaled=v=>{
 if(typeof v!=='number'&&typeof v!=='string')return null;const t=String(v).trim().replace(',','.');
 if(!/^-?\d{1,15}(?:\.\d{1,8})?$/.test(t))return null;
 const negative=t.startsWith('-'),[whole,dec='']=t.replace('-','').split('.');
 return (negative?-1n:1n)*(BigInt(whole)*100000000n+BigInt(dec.padEnd(8,'0')||'0'));
};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const isRatio=t=>['percent','percentAbs','ratio','average'].includes(t);
export function calculateApprovedKpi(code,a,b){
 const d=definitions.get(code);if(!d)return fail('kpi_inconnu');
 const type=d[1],needsB=Boolean(d[5]);
 let value=null,reason=null;
 if(!finite(a))reason='variable_a_nd';
 else if(needsB&&!finite(b))reason='variable_b_nd';
 else if(isRatio(type)&&b===0)reason='denominateur_nul';
 else if(type==='percent')value=a/b*100;
 else if(type==='percentAbs')value=a/Math.abs(b)*100;
 else if(type==='ratio'||type==='average')value=a/b;
 else if(type==='difference')value=a-b;
 else if(type==='maxZeroDifference')value=Math.max(a-b,0);
 else if(type==='count'||type==='sum')value=a;
 else return fail('type_non_supporte');
 if(value!==null&&!finite(value)){value=null;reason='precision_hors_limite'}
 const substitution=needsB?type==='difference'?String(a)+' − '+String(b):type==='maxZeroDifference'?'MAX('+a+' − '+b+' ; 0)':String(a)+' / '+(type==='percentAbs'?'|'+b+'|':b)+(type.startsWith('percent')?' × 100':''):String(a);
 return {ok:true,code,formula:d[2],unit:d[3],value,status:value===null?'nd':'calcule',reason,substitution};
}
export function prepareBoundKpiSnapshot({tenant,actor,code,period,scopeId,asOf,binding,batches,threshold}={}){
 const def=definitions.get(code);
 if(!def||!uuid(tenant)||!actorOk(actor,tenant)||!uuid(scopeId)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)||!date(asOf)||period>asOf.slice(0,7))return fail('contexte');
 const nd=reason=>({ok:true,code,tenant,period,scopeId,dictionaryVersion:KPI_DICTIONARY_VERSION,dictionaryHash:KPI_DICTIONARY_SHA256,formula:def[2],unit:def[3],value:null,status:'nd',reason,alertProposed:false,alertSent:false,writePerformed:false});
 if(!binding)return nd('mapping_non_approuve');
 if(!versioned(binding,tenant)||!approved(binding)||binding.kpiCode!==code||binding.dictionaryVersion!==KPI_DICTIONARY_VERSION||binding.dictionaryHash!==KPI_DICTIONARY_SHA256||binding.scopeId!==scopeId||binding.ownerId===actor.userId||binding.validatorId===actor.userId||
 !date(binding.from)||!date(binding.to)||binding.from>asOf||asOf>binding.to||!Array.isArray(binding.variables)||binding.variables.length!==(def[5]?2:1)||!pos(binding.maxAgeDays))return fail('mapping_invalide');
 const expected=def[5]?['a','b']:['a'],values={},sources=[];
 for(const variable of expected){
  const mapping=binding.variables.find(v=>v.key===variable);
  if(!mapping||mapping.label!==def[variable==='a'?4:5]||!['sum','count'].includes(mapping.aggregation)||!str(mapping.module)||!str(mapping.form))return fail('mapping_variable');
  const contract=recordContract(mapping.module,mapping.form);
  if(!contract||contract.mode!=='preview_generic'||mapping.aggregation==='sum'&&!contract.fields.some(([name,type])=>name===mapping.field&&type==='number')||mapping.aggregation==='count'&&mapping.field!==undefined)return fail('mapping_formulaire');
  const batch=batches?.[variable];
  if(!batch)return nd('source_absente_'+variable);
  if(!versioned(batch,tenant)||!approved(batch)||batch.bindingId!==binding.id||batch.bindingVersion!==binding.version||batch.scopeId!==scopeId||batch.period!==period||batch.key!==variable||!str(batch.queryEvidence)||!date(batch.observedOn)||batch.observedOn>asOf||!Array.isArray(batch.records)||batch.records.length>10000)return fail('source_invalide');
  if(batch.completeEnumeration!==true)return nd('source_incomplete_'+variable);
  const ageDays=(Date.parse(asOf)-Date.parse(batch.observedOn))/86400000;
  if(ageDays>binding.maxAgeDays)return nd('source_perimee_'+variable);
  const ids=new Set(),proof=[];let total=0n;
  for(const record of batch.records){
   if(!versioned(record,tenant)||ids.has(record.id)||record.module!==mapping.module||record.form!==mapping.form||record.period!==period||record.scopeId!==scopeId||record.status!=='Validé')return fail('source_portee_statut_doublon');
   ids.add(record.id);
   const v=mapping.aggregation==='count'?100000000n:scaled(record.data?.[mapping.field]);
   if(v===null)return nd('champ_source_nd_'+variable);
   total+=v;proof.push([record.id,record.version,v.toString()]);
  }
  if(total>BigInt(Number.MAX_SAFE_INTEGER)*100000000n||total< -BigInt(Number.MAX_SAFE_INTEGER)*100000000n)return nd('precision_source_'+variable);
  values[variable]=Number(total)/1e8;
  proof.sort((a,b)=>a[0].localeCompare(b[0]));
  sources.push({variable,batchId:batch.id,batchVersion:batch.version,records:proof.length,sourceDigest:hash(proof),queryEvidence:batch.queryEvidence,ageDays,module: mapping.module,form:mapping.form,field:mapping.field||null});
 }
 const result=calculateApprovedKpi(code,values.a,values.b);
 if(!result.ok)return result;
 let alertProposed=false;
 if(threshold){
  if(!versioned(threshold,tenant)||!approved(threshold)||threshold.kpiCode!==code||threshold.scopeId!==scopeId||threshold.dictionaryVersion!==KPI_DICTIONARY_VERSION||!date(threshold.from)||!date(threshold.to)||threshold.from>asOf||asOf>threshold.to||!finite(threshold.value)||!['min','max'].includes(threshold.direction))return fail('seuil_non_approuve');
  if(result.status==='calcule')alertProposed=threshold.direction==='min'?result.value<threshold.value:result.value>threshold.value;
 }
 return {...result,tenant,period,scopeId,dictionaryVersion:KPI_DICTIONARY_VERSION,dictionaryHash:KPI_DICTIONARY_SHA256,bindingId:binding.id,bindingVersion:binding.version,sources,thresholdId:threshold?.id||null,thresholdVersion:threshold?.version||null,alertProposed,alertSent:false,writePerformed:false};
}
