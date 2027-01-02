import fs from 'node:fs';
import vm from 'node:vm';
import {pathToFileURL} from 'node:url';
import {buildRegistry} from './registry-288.mjs';
import {recordContract} from '../api/_lib/record-contract.js';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const type=t=>({amount:'number',decimal:'number',number:'number',date:'date',checkbox:'checkbox',textarea:'textarea',text:'text',email:'email'})[t]||null;
export function reviewCandidates(){
 const ctx=vm.createContext({window:{}});
 for(const name of ['diavifin-forms-1.js','diavifin-forms-2.js','diavifin-forms-3.js','diavifin-forms-4.js','diavifinforms.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8'),ctx);
 const historical=ctx.window.DIAVICIN_DIAVIFIN.forms(),native=buildRegistry().filter(r=>r.kind==='generique');
 return Array.from(historical,(f,i)=>{
   const gaps=f.fields.flatMap((field,j)=>field.seedMissing?[j+1]:[]);
   const candidates=native.map(r=>{
     const target=recordContract(r.module,r.form),used=new Set(),links=[];
     for(const [j,source] of f.fields.entries()){
       if(source.seedMissing||source.readonly||!type(source.inputType)||['relation','select'].includes(source.inputType))continue;
       const matches=target.fields.flatMap(([name,t],k)=>norm(name)===norm(source.label)&&type(source.inputType)===t?[k+1]:[]);
       if(matches.length===1&&!used.has(matches[0])){used.add(matches[0]);links.push({ordinal:j+1,targetOrdinal:matches[0]})}
     }
     const covered=new Set(links.map(l=>l.ordinal));
     return {target:r.id,exactFormLabel:norm(r.form)===norm(f.label),links,requiredUnmapped:f.fields.flatMap((s,j)=>s.required&&!covered.has(j+1)?[j+1]:[])};
   }).filter(c=>c.exactFormLabel&&c.links.length>0||c.links.length>=2)
     .sort((a,b)=>Number(b.exactFormLabel)-Number(a.exactFormLabel)||b.links.length-a.links.length||a.target.localeCompare(b.target))
     .slice(0,5);
   const sourceGap=Boolean(f.seedMissing)||gaps.length>0;
   return {id:'DVF-'+String(i+1).padStart(3,'0'),sourceGap,missingForm:Boolean(f.seedMissing),missingFields:gaps,fieldCount:f.fields.length,
     candidates:sourceGap?[]:candidates,recommendation:sourceGap?'source_manquante':candidates.length>0?'examiner_rapprochement':'conserver_brouillon',
     humanDecisionRequired:true,executionAuthorized:false};
 });
}
export function historicalReviewReport(){
 const rows=reviewCandidates(),gap=rows.filter(r=>r.sourceGap),candidate=rows.filter(r=>r.recommendation==='examiner_rapprochement');
 return {forms:rows.length,fields:rows.reduce((s,r)=>s+r.fieldCount,0),sourceGaps:gap.length,candidateForms:candidate.length,remainingHumanDecisions:rows.length,writes:0,executionAuthorized:false,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify(historicalReviewReport(),null,2));
