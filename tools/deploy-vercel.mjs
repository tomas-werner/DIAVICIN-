// Déploiement Vercel inline (repli tant que le dépôt GitHub privé n'est pas accessible).
// Fichiers inchangés référencés par SHA-1 (déjà uploadés au déploiement précédent),
// seuls les fichiers modifiés depuis le dernier déploiement partent en clair :
// le payload argv reste sous la limite E2BIG. État : tools/.deploy-state.json (local).
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';
const root=new URL('..',import.meta.url).pathname;
if(process.env.DIAVICIN_DEPLOY_PREVIEW!=='1')throw Error('Confirmer un déploiement Preview uniquement via DIAVICIN_DEPLOY_PREVIEW=1');
const include=['vercel.json','package.json','package-lock.json','public','api','tools/build-ocr-assets.mjs'];
const compact=s=>s; // Le contenu exact du dépôt, jamais réécrit au déploiement.
const statePath=path.join(root,'tools/.deploy-state.json');
const state=fs.existsSync(statePath)?JSON.parse(fs.readFileSync(statePath,'utf8')):{};
const files=[];const next={};
const add=(rel,data)=>{const sha=crypto.createHash('sha1').update(data).digest('hex');next[rel]=sha;
  files.push(state[rel]===sha?{file:rel,sha,size:Buffer.byteLength(data)}:{file:rel,data,encoding:'utf-8'});};
const walk=p=>{for(const e of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,e.name);
  if(path.relative(root,f)==='public/vendor/ocr')continue;if(e.isDirectory())walk(f);else add(path.relative(root,f),compact(fs.readFileSync(f,'utf8')));}};
for(const i of include){const p=path.join(root,i);fs.statSync(p).isDirectory()?walk(p):add(i,compact(fs.readFileSync(p,'utf8')));}
const payload={forceNew:'1',requestBody:{name:'diavicin',project:'diavicin',target:'preview',files,
  projectSettings:{framework:null,outputDirectory:'public'},
  meta:{lot:process.argv[2]||'lot',environment:'preview',production_authorized:'false'}}};
if(Buffer.byteLength(JSON.stringify(payload))>110000)throw Error('Payload inline trop volumineux : utiliser le connecteur Vercel Preview');
const out=execFileSync('/opt/hatch/bin/vercel',['call-tool','--name','create_deployment','--arguments-json',JSON.stringify(payload)],{encoding:'utf8',maxBuffer:32*1024*1024});
fs.writeFileSync(statePath,JSON.stringify(next,null,1));
console.log(out.slice(0,4000));
