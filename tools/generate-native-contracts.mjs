// Génère les contrats du seul catalogue natif public déjà présent dans DIAVICIN.
// Aucun catalogue privé, aucune donnée ni extraction externe.
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url);
export function nativeContracts(){
 const ctx=vm.createContext({window:{}});
 for(const p of ['public/catalog.js','public/formdefs.js'])vm.runInContext(fs.readFileSync(new URL(p,root),'utf8'),ctx);
 const source=fs.readFileSync(new URL('public/app.js',root),'utf8'),end=source.indexOf('const TRANSITIONS=');
 if(end<0)throw new Error('definition_champs_native_introuvable');
 vm.runInContext(source.slice(0,end)+`\nwindow.__contracts=C.modules.map(m=>({module:m.id,forms:m.forms.map(f=>{module=m;form=f;return {form:f,fields:fieldDefsFor()}})}));`,ctx);
 const shapes=[],indices=new Map(),catalog={};
 for(const m of ctx.window.__contracts){
   catalog[m.module]={};
   for(const f of m.forms){
     // Types et options du formulaire public ; shapes dédupliqués, aucune valeur de saisie.
     const fields=f.fields.map(x=>[x.name,x.type,...(x.options?[Array.from(x.options)]:[])]);
     const key=JSON.stringify(fields);let i=indices.get(key);
     if(i===undefined){i=shapes.length;indices.set(key,i);shapes.push(fields);}
     catalog[m.module][f.form]=i;
   }
 }
 return JSON.parse(JSON.stringify({shapes,catalog}));
}
export function sourceText(){const {shapes,catalog}=nativeContracts();return '// Généré par tools/generate-native-contracts.mjs depuis les seuls formulaires publics natifs.\nexport const FIELD_SHAPES='+JSON.stringify(shapes)+';\nexport const FORM_SHAPES='+JSON.stringify(catalog,null,2)+';\n';}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const target=fileURLToPath(new URL('../api/_lib/native-contract-data.js',import.meta.url));fs.writeFileSync(target,sourceText());console.log('Génération contrats natifs terminée');
}
