import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {qualifyHistorical} from './historical-qualification.mjs';
import {checkHistoricalPlan} from './historical-migration-plan.mjs';
import {recordContract} from '../api/_lib/record-contract.js';

export const inventory=()=>qualifyHistorical({ordinals:true});
const refusal=error=>({ok:false,error,writes:0,executionAuthorized:false});
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
export function checkFieldMapping(entries){
  if(!Array.isArray(entries)||entries.length>115||entries.some(e=>!exact(e,['decision','fields'])))return refusal('format');
  const plan=checkHistoricalPlan(entries.map(e=>e.decision));
  if(!plan.ok)return refusal(plan.error);
  const forms=new Map(inventory().map(f=>[f.id,f]));
  const targets=new Set(),reviews=new Set();
  let linked=0,retained=0;
  for(const {decision:d,fields} of entries){
    if(reviews.has(d.reviewRef))return refusal('revue_reutilisee');
    reviews.add(d.reviewRef);
    const src=forms.get(d.id);
    if(!Array.isArray(fields)||fields.length!==src.fields.length)return refusal('cardinalite_source');
    const merge=d.decision==='fusion';
    const dest=merge?recordContract(...d.target.slice(7).split('|')).fields:[];
    if(merge&&targets.has(d.target))return refusal('fusion_multiple_a_arbitrer');
    if(merge)targets.add(d.target);
    const seen=new Set(),used=new Set();
    for(const link of fields){
      if(!exact(link,['ordinal','targetOrdinal','ruleRef'])||!Number.isSafeInteger(link.ordinal)
        ||link.ordinal<1||link.ordinal>fields.length||seen.has(link.ordinal))return refusal('ordinal_invalide');
      seen.add(link.ordinal);
      const source=src.fields[link.ordinal-1],n=link.targetOrdinal;
      if(link.ruleRef!==null&&(typeof link.ruleRef!=='string'||!/^PREUVE-[A-Z0-9-]{4,64}$/.test(link.ruleRef)
        ||[d.provenanceRef,d.reviewRef].includes(link.ruleRef)))return refusal('regle_invalide');
      if(n===null){
        if(merge&&source.required)return refusal('requis_non_raccorde');
        retained++;continue;
      }
      if(!merge||!Number.isSafeInteger(n)||n<1||n>dest.length||used.has(n))return refusal('cardinalite_cible');
      if((source.relation||source.readonly)&&!link.ruleRef)return refusal('dependance_non_revue');
      used.add(n);linked++;
    }
    if(merge&&(!used.size||dest.some(([name],i)=>['Référence','Libellé'].includes(name)&&!used.has(i+1))))
      return refusal('cible_incomplete');
  }
  return {ok:true,linked,retained,remaining:plan.remaining,writes:0,executionAuthorized:false,scope:'structure_seulement'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv.includes('--check')){
    let result;
    try{result=checkFieldMapping(JSON.parse(readFileSync(0,'utf8')))}catch{result=refusal('format')}
    console.log(JSON.stringify(result));if(!result.ok)process.exitCode=1;
  }else console.log(JSON.stringify(inventory()));
}
