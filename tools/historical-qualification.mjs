import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

export function qualifyHistorical({ordinals=false}={}){
 const ctx=vm.createContext({window:{}});
 for(const name of ['diavifin-forms-1.js','diavifin-forms-2.js','diavifin-forms-3.js','diavifin-forms-4.js','diavifinforms.js']){
  vm.runInContext(fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8'),ctx);
 }
 const api=ctx.window.DIAVICIN_DIAVIFIN, forms=api.forms();
 assert.equal(forms.length,115);
 assert.equal(new Set(forms.map(f=>f.code)).size,forms.length);
 return Array.from(forms,(f,i)=>{
  const id='DVF-'+String(i+1).padStart(3,'0');
  const required=f.fields.filter(x=>x.required&&!x.readonly);
  assert.equal(new Set(f.fields.map(x=>x.key)).size,f.fields.length,id);
  const values=Object.fromEntries(required.map(x=>[x.key,'TEST']));
  assert.equal(api.validate(f,values).ok,true,id);
  assert.equal(api.validate(f,{}).missing.length,required.length,id);
  for(const field of required){
   const missing={...values,[field.key]:'  '};
   const result=api.validate(f,missing);
   assert.equal(result.ok,false,id);
   assert.equal(result.missing.length,1,id);
   assert.equal(result.missing[0],field.key,id);
  }
  if(ordinals)return {id,sourceMissing:Boolean(f.seedMissing),fields:Array.from(f.fields,(x,j)=>({
   ordinal:j+1,required:Boolean(x.required),readonly:Boolean(x.readonly),sourceMissing:Boolean(x.seedMissing),
   relation:['relation','select'].includes(x.inputType)
  }))};
  return {id,fields:f.fields.length,required:required.length,readonlyRequired:f.fields.filter(x=>x.required&&x.readonly).length,missingForm:Number(f.seedMissing),missingFields:f.fields.filter(x=>x.seedMissing).length,relations:f.fields.filter(x=>x.inputType==='relation'||x.inputType==='select').length,draftCreate:f.fields.filter(x=>x.draftCreate).length};
 });
}
export function qualificationMarkdown(rows=qualifyHistorical()){
 const totals=Object.keys(rows[0]).filter(k=>k!=='id').map(k=>rows.reduce((n,r)=>n+r[k],0));
 return '# INT-HIST-01 — Qualification technique des 115 historiques\n\n'+
 'Inventaire ordinal sans recopie des intitulés, codes ni clés historiques. Contrôle du catalogue et de la présence des champs requis éditables sur données fictives. Aucun test de conformité métier, de type SQL, de persistance ou de droits métier. Tous les formulaires restent en brouillon local. Aucun formulaire historique autorisé à écrire en base.\n\n'+
 '| Ordinal | Champs | Requis éditables | Requis lecture seule | Formulaire source manquant (indicateur) | Champs source manquants (indicateur) | Listes/relations à vérifier | Champs création brouillon |\n|---|---:|---:|---:|---:|---:|---:|---:|\n'+
 rows.map(r=>'| '+Object.values(r).join(' | ')+' |').join('\n')+'\n| Total | '+totals.join(' | ')+' |\n\n'+
 'Suite pour chaque ordinal : valider provenance et périmètre, résoudre les indicateurs source, définir champs calculés ou fournis par le serveur, listes et relations, types et contraintes, droits et isolation, contrat de persistance dédié puis recette métier avec données synthétiques. Ne pas importer de code privé ni de données réelles. Production NO-GO.\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 fs.writeFileSync(new URL('../docs/INT-HISTORIQUES-115.md',import.meta.url),qualificationMarkdown());
}
