import fs from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {RECORD_FORMS} from '../api/_lib/record-catalog.js';
import {recordContract} from '../api/_lib/record-contract.js';
import {qualifyHistorical} from './historical-qualification.mjs';

const states=new Map([['Consultation partielle','consultation_partielle'],['Habilitations seules','habilitations_seules'],['Non raccordé UI/API spécialisée','non_raccorde']]);
export function buildRegistry(matrix=fs.readFileSync(new URL('../docs/INT-SPECIALISES-54.md',import.meta.url),'utf8')){
 const specialized=new Map();
 for(const line of matrix.split('\n')){
  const parts=line.split('|').map(s=>s.trim());
  if(parts.length===5&&states.has(parts[3])){
   const key=parts[1]+'|'+parts[2];assert(!specialized.has(key),key);specialized.set(key,states.get(parts[3]));
  }
 }
 assert.equal(specialized.size,54);
 const native=Object.entries(RECORD_FORMS).flatMap(([module,forms])=>forms.map(form=>{
  const contract=recordContract(module,form);assert(contract,module+'/'+form);
  const key=module+'|'+form,isSpecial=contract.mode==='specialized_pending';
  assert.equal(specialized.has(key),isSpecial,key);
  return {id:'native:'+key,origin:'native',module,form,kind:isSpecial?'specialise':'generique',state:isSpecial?specialized.get(key):'contrat_crud_preview',fields:contract.fields.length,decision:'conserver',proof:'recette_reelle_non_prouvee'};
 }));
 assert.equal(native.length,173);
 const historical=qualifyHistorical().map(r=>({id:r.id,origin:'historique',module:null,form:null,kind:'historique',state:'brouillon_local',fields:r.fields,decision:'qualification_metier_requise',target:null,proof:'provenance_et_persistance_non_prouvees',priority:r.missingForm||r.missingFields?'source_a_resoudre':r.readonlyRequired||r.relations?'dependances_a_qualifier':'comparaison_metier_requise'}));
 const rows=[...native,...historical];assert.equal(rows.length,288);assert.equal(new Set(rows.map(r=>r.id)).size,288);
 return rows;
}
export function registryMarkdown(rows=buildRegistry()){
 const count=(key,value)=>rows.filter(r=>r[key]===value).length;
 const esc=s=>String(s??'—').replaceAll('|','\\|');
 return '# DIAVICIN — Registre 288 (généré)\n\n'+
 'Source de vérité calculée : catalogue natif et contrats existants, matrice des 54 spécialisés, inventaire ordinal des 115 historiques. Ne pas éditer les lignes générées. Aucun nom, code ou clé historique reproduit. Les 288 entrées sont un inventaire, pas une garantie de 288 formulaires métier distincts. Aucun historique autorisé à écrire ; les décisions de fusion, archivage et migration nécessitent provenance et validation.\n\n'+
 '- 119 contrats génériques Preview ; 54 spécialisés ('+count('state','consultation_partielle')+' consultations partielles, '+count('state','habilitations_seules')+' habilitations seules, '+count('state','non_raccorde')+' non raccordés) ; 115 historiques en brouillon.\n- 0 recette métier complète attestée par ce registre.\n\n'+
 '| ID | Origine | Module | Formulaire | Type | État | Champs | Décision / priorité |\n|---|---|---|---|---|---|---:|---|\n'+
 rows.map(r=>'| '+[r.id,r.origin,r.module,r.form,r.kind,r.state,r.fields,r.decision+(r.priority?' / '+r.priority:'')].map(esc).join(' | ')+' |').join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const target=new URL('../docs/REGISTRE-288.md',import.meta.url),content=registryMarkdown();
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(target,'utf8'),content,'Registre désynchronisé');
 else fs.writeFileSync(target,content);
}
