// Planification uniquement ; aucun contenu historique ni donnée modèle exporté.
import assert from 'node:assert/strict';
import {qualifyHistorical} from './historical-qualification.mjs';
import {buildRegistry} from './registry-288.mjs';
const idPattern=/^DVF-\d{3}$/;
const refPattern=/^PREUVE-[A-Z0-9-]{4,64}$/;
export function historicalReviewQueue(){
 return qualifyHistorical().map(r=>({id:r.id,fields:r.fields,sourceGap:Boolean(r.missingForm||r.missingFields),dependencyReview:Boolean(r.readonlyRequired||r.relations),decision:'en_attente',target:null}));
}
// Une décision déjà validée peut être contrôlée structurellement, jamais authentifiée ici.
export function checkHistoricalPlan(entries=[]){
 if(!Array.isArray(entries)||entries.length>115)return {ok:false,error:'plan_invalide',writes:0};
 const queue=new Map(historicalReviewQueue().map(r=>[r.id,r]));
 const targets=new Map(buildRegistry().filter(r=>r.origin==='native').map(r=>[r.id,r]));
 const seen=new Set(),planned=[];
 for(const e of entries){
  if(!e||!['id','reviewRef','provenanceRef'].every(k=>typeof e[k]==='string')||Object.keys(e).sort().join(',')!=='decision,id,provenanceRef,reviewRef,target'||!idPattern.test(e.id)||!queue.has(e.id)||seen.has(e.id)||!refPattern.test(e.provenanceRef)||!refPattern.test(e.reviewRef)||e.provenanceRef===e.reviewRef)
   return {ok:false,error:'preuve_ou_ordinal_invalide',writes:0};
  if(!['fusion','conserver_brouillon','archiver_logiquement'].includes(e.decision))return {ok:false,error:'decision_invalide',writes:0};
  if(e.decision==='fusion'&&(!targets.has(e.target)||targets.get(e.target).kind!=='generique'||queue.get(e.id).sourceGap)||e.decision!=='fusion'&&e.target!==null)return {ok:false,error:'cible_ou_source_non_qualifiee',writes:0};
  seen.add(e.id);planned.push({id:e.id,decision:e.decision,target:e.target,verification:'structure_seulement'});
 }
 return {ok:true,planned,remaining:115-seen.size,writes:0,executionAuthorized:false};
}
