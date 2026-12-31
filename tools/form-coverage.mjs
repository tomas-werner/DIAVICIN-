// Inventaire des contrats natifs et des brouillons historiques déjà catalogués publiquement.
// Ne réexporte pas les libellés, codes ou champs DIAVIFIN : numéros et compteurs seulement.
import fs from 'node:fs';
import vm from 'node:vm';
import {pathToFileURL} from 'node:url';
import {RECORD_FORMS} from '../api/_lib/record-catalog.js';
import {recordContract} from '../api/_lib/record-contract.js';
export function formCoverage(){
 const native=Object.entries(RECORD_FORMS).flatMap(([module,forms])=>forms.map(form=>{
  const c=recordContract(module,form);if(!c)throw new Error('contrat_manquant');
  return {module,form,fields:c.fields.length,mode:c.mode,actions:c.actions.join(', '),lotClaim:c.lotClaim};
 }));
 const ctx=vm.createContext({window:{}});
 for(const name of ['diavifin-forms-1.js','diavifin-forms-2.js','diavifin-forms-3.js','diavifin-forms-4.js','diavifinforms.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+name,import.meta.url),'utf8'),ctx);
 const historic=ctx.window.DIAVICIN_DIAVIFIN.forms().map((f,i)=>({id:'DVF-'+String(i+1).padStart(3,'0'),family:f.family,fields:f.fields.length,required:f.fields.filter(x=>x.required).length,readonly:f.fields.filter(x=>x.readonly).length,mode:'draft_local_only',actions:'aucune API'}));
 const summary={native:native.length,nativeFields:native.reduce((a,x)=>a+x.fields,0),generic:native.filter(x=>x.mode==='preview_generic').length,specialized:native.filter(x=>x.mode==='specialized_pending').length,claims:native.filter(x=>x.lotClaim).length,historic:historic.length,historicFields:historic.reduce((a,x)=>a+x.fields,0),total:native.length+historic.length,updatePrepared:native.filter(x=>x.mode==='preview_generic').length,updateDurable:0,deleteDurable:0,recetteSignee:0};
 return {summary,native,historic};
}
export function markdown(){
 const {summary:s,native,historic}=formCoverage();
 return '# ERP-01D-A — Matrice des 288 formulaires\n\nGénérée depuis les seuls catalogues publics actuels. Aucun code privé ni champ historique republié. Les actions génériques sont **préparées, non prouvées sur base distante**, exclusivement Preview. Édition brouillon préparée, aucune édition durable prouvée, aucun effacement activé ; la présence d’un contrat ne vaut pas une recette.\n\n| Compteur | Valeur |\n|---|---:|\n'+Object.entries(s).map(([k,v])=>'| '+k+' | '+v+' |').join('\n')+'\n\n## Formulaires natifs (173)\n| Module | Formulaire | Contrôles | Mode | Actions prévues | Lot canonique |\n|---|---|---:|---|---|---|\n'+native.map(x=>'| '+[x.module,x.form,x.fields,x.mode,x.actions||'aucune',x.lotClaim?'requis':'—'].join(' | ')+' |').join('\n')+'\n\n## Brouillons historiques (115)\nOrdinal = ordre du catalogue public existant ; aucune recopie des intitulés/identifiants privés historiques.\n| Ordinal | Famille | Champs | Requis | Lecture seule | Mode |\n|---|---|---:|---:|---:|---|\n'+historic.map(x=>'| '+[x.id,x.family,x.fields,x.required,x.readonly,x.mode].join(' | ')+' |').join('\n')+'\n\nRestant : qualification métier/permissions par poste, provenance des reprises historiques, modèles et contrats spéciaux, intégration UI, test PostgreSQL réel, recette signée. Pas de nouvelle copie privée. NO-GO.\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){fs.writeFileSync(new URL('../docs/ERP-01D-A-contrats-formulaires.md',import.meta.url),markdown());console.log(formCoverage().summary);}
