// Local-only redacted scan: explicit tracked manifest or full reachable Git blob history.
// Never print matched content, open authenticated URLs or inspect the workspace outside the selected tree.
import {readFileSync,lstatSync,realpathSync} from 'node:fs';
import {resolve,relative,isAbsolute} from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const rules=[
 ['private_key',/-----BEGIN (?:[A-Z0-9]+ )?PRIVATE KEY-----/g],
 ['github_token',/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/g],
 ['aws_key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
 ['stripe_live',/\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/g],
 ['google_key',/\bAIza[A-Za-z0-9_-]{35}\b/g],
 ['slack_token',/\bxox[baprs]-[A-Za-z0-9-]{16,}\b/g],
 ['db_uri',/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:/@]+:[^\s/@]+@/g],
 ['bearer_literal',/\bBearer [A-Za-z0-9_-]{24,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\b/g]
];
export function scanBytes(bytes){
 const src=bytes.toString('utf8'),counts={};
 for(const [name,re] of rules){const count=[...src.matchAll(re)].length;if(count)counts[name]=count}
 return counts;
}
export function scanManifest(root,paths){
 const base=realpathSync(root),hitsByPath=new Map(),missing=[];
 for(const p of new Set(paths)){
  if(typeof p!=='string'||isAbsolute(p)||p.includes('\\')||p.split('/').some(x=>x==='..'||x==='.'||x===''))throw Error('invalid manifest path');
  try{
   const f=resolve(base,p),rel=relative(base,realpathSync(f));
   if(rel!==p||!lstatSync(f).isFile())throw Error('not ordinary file');
   const hits=scanBytes(readFileSync(f));if(Object.keys(hits).length)hitsByPath.set(p,hits);
  }catch{missing.push(p)}
 }
 return {scope:'manifest',files:new Set(paths).size,findings:Object.fromEntries(hitsByPath),missing,complete:missing.length===0};
}
export function scanHistory(root){
 const git=(args)=>execFileSync('git',['-C',root,...args],{maxBuffer:64*1024*1024,stdio:['ignore','pipe','ignore']});
 if(git(['rev-parse','--is-shallow-repository']).toString().trim()!=='false')throw Error('history shallow or unavailable');
 git(['rev-parse','--verify','HEAD']);
 const ids=[...new Set(git(['rev-list','--objects','--all','--no-object-names']).toString().trim().split(/\s+/).filter(Boolean))];
 const findings={};let blobs=0;
 for(const id of ids){
  if(!/^[a-f0-9]{40,64}$/.test(id))throw Error('invalid object');
  if(git(['cat-file','-t',id]).toString().trim()!=='blob')continue;
  blobs++;const hits=scanBytes(git(['cat-file','blob',id]));if(Object.keys(hits).length)findings[id]=hits;
 }
 return {scope:'reachable-git-history',blobs,findings,complete:true};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try {
  const [mode,arg]=process.argv.slice(2);
  const result=mode==='--manifest'&&arg?scanManifest(process.cwd(),JSON.parse(readFileSync(arg,'utf8'))):mode==='--history'?scanHistory(process.cwd()):null;
  if(!result)throw Error('explicit scope required');
  console.log(JSON.stringify(result,null,2));if(!result.complete||Object.keys(result.findings).length)process.exitCode=2;
 }catch{console.error('Scan incomplete: scope/history unavailable or unreadable.');process.exitCode=2}
}
