// Plan de recette déterministe, depuis les registres publics existants. Aucun déploiement.
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {formCoverage} from './form-coverage.mjs';
import {gates} from '../api/gates.js';
function publicModule(path,key){
  const ctx=vm.createContext({window:{}});
  vm.runInContext(fs.readFileSync(new URL('../public/'+path,import.meta.url),'utf8'),ctx);
  return ctx.window[key];
}
const code=(prefix,i)=>prefix+'-'+String(i+1).padStart(3,'0');
const sha=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const revision=v=>typeof v==='string'&&/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(v);
const PR=['Version source','Base principale','Base de recette','ORO','OCR','Miroir fichiers','Sauvegarde et restauration','Formulaires','Sécurité','Décision de mise en service'];
export function buildRecipePlan(){
  const {native,historic}=formCoverage();
  const screen=publicModule('screenrecette.js','DIAVICIN_SCREENRECETTE');
  const recipe=publicModule('recettecdc.js','DIAVICIN_RECETTECDC');
  const forms=[...native.map((x,i)=>({id:code('NAT',i),mode:x.mode,module:x.module,form:x.form})),
    ...historic.map(x=>({id:x.id,mode:x.mode}))];
  const checks=forms.flatMap(f=>screen.CRITERIA.map((label,i)=>({id:f.id+'-C'+(i+1),kind:'screen',label})));
  for(const [prefix,list] of [['IMMO',recipe.IMMO],['UAT',recipe.UAT],['SEC',recipe.SEC],['NFR',recipe.NFR]])
    checks.push(...list.map((label,i)=>({id:code(prefix,i),kind:'scenario',label})));
  checks.push(...PR.map((label,i)=>({id:code('PR',i),kind:'production-readiness',label})));
  const p0=gates({}).gates.map(g=>({id:g.id,label:g.label,requirement:g.etape,open:true}));
  if(new Set(checks.map(c=>c.id)).size!==checks.length)throw Error('identifiants_recette_dupliques');
  return {forms,checks,p0,summary:{native:native.length,historic:historic.length,forms:forms.length,
    screenChecks:forms.length*screen.CRITERIA.length,scenarios:recipe.IMMO.length+recipe.UAT.length+recipe.SEC.length+recipe.NFR.length,
    pr:PR.length,p0:p0.length,open:p0.length,signed:0,productionAuthorized:false}};
}
// Contrôle de forme de preuves fictives uniquement, jamais validation de service ni signature.
export function inspectFixtureEvidence({plan,expectedRevision,entries=[]}={}){
  const fail=reason=>({ok:false,reason,productionAuthorized:false,signed:0});
  if(!revision(expectedRevision)||!Array.isArray(plan?.checks)||!Array.isArray(entries)||entries.length>plan.checks.length) return fail('contexte');
  const ids=new Set(plan.checks.map(x=>x.id)),seen=new Set();let passed=0,failed=0;
  for(const entry of entries){
    if(!ids.has(entry?.checkId)||seen.has(entry.checkId)||entry.revision!==expectedRevision||
      entry.environment!=='local-fixture'||entry.synthetic!==true||!sha(entry.artifactSha256)||!['pass','fail'].includes(entry.result))return fail('preuve_invalide');
    seen.add(entry.checkId);if(entry.result==='pass')passed++;else failed++;
  }
  return {ok:true,passed,failed,missing:ids.size-seen.size,signed:0,productionAuthorized:false};
}
// Vérifie uniquement un lot de buffers factices déjà en mémoire ; aucune restauration.
export function compareFixtureBackup({manifest,files}={}){
  const fail=reason=>({ok:false,reason,restorePerformed:false,productionAuthorized:false});
  if(manifest?.synthetic!==true||manifest.environment!=='isolated-fixture'||!Array.isArray(manifest.files)||!manifest.files.length||
    manifest.files.length>100||!Array.isArray(files)||files.length!==manifest.files.length)return fail('contexte');
  const validName=n=>typeof n==='string'&&/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,99}$/.test(n)&&!n.includes('..');
  const map=new Map();
  for(const f of files){if(!validName(f?.name)||map.has(f.name)||!Buffer.isBuffer(f.bytes)||f.bytes.length>25*1024*1024)return fail('fichier');map.set(f.name,f.bytes);}
  const seen=new Set();
  for(const m of manifest.files){
    const b=map.get(m?.name);
    if(!validName(m?.name)||seen.has(m.name)||!b||!sha(m.sha256)||m.sizeBytes!==b.length||
      createHash('sha256').update(b).digest('hex')!==m.sha256)return fail('empreinte_ou_taille');
    seen.add(m.name);
  }
  return {ok:true,files:seen.size,restorePerformed:false,productionAuthorized:false};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const p=buildRecipePlan();console.log(JSON.stringify(process.argv.includes('--full')?p:p.summary,null,2));
}
