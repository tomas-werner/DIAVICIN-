import assert from 'node:assert/strict';
import fs from 'node:fs';
import {nativeContracts,sourceText} from '../tools/generate-native-contracts.mjs';
import {formCoverage,markdown} from '../tools/form-coverage.mjs';
import {recordContract,validateNativeFields,allowedForm,needsLotClaim} from '../api/_lib/record-contract.js';
const {summary,native,historic}=formCoverage();
assert.deepEqual(summary,{native:173,nativeFields:3826,generic:119,specialized:54,claims:5,historic:115,historicFields:1645,total:288,updatePrepared:119,updateDurable:0,deleteDurable:0,recetteSignee:0});
assert.equal(new Set(native.map(x=>x.module+'|'+x.form)).size,173);
assert.equal(new Set(historic.map(x=>x.id)).size,115);
assert.equal(historic.reduce((n,x)=>n+x.required,0),447);assert.equal(historic.reduce((n,x)=>n+x.readonly,0),470);
assert.equal(fs.readFileSync(new URL('../api/_lib/native-contract-data.js',import.meta.url),'utf8'),sourceText());
assert.equal(fs.readFileSync(new URL('../docs/ERP-01D-A-contrats-formulaires.md',import.meta.url),'utf8'),markdown());
assert(nativeContracts().shapes.length<173);
for(const item of native){
 const c=recordContract(item.module,item.form);assert(c);assert.equal(c.deleteAllowed,false);
 assert.equal(allowedForm(item.module,item.form),item.mode==='preview_generic');
 if(c.mode==='specialized_pending'){assert.equal(c.actions.length,0);assert(!validateNativeFields(item.module,item.form,{}).ok);}
 assert.equal(c.lotClaim,needsLotClaim(item.module,item.form));
}
const base={Référence:'FICTIF',Libellé:'Fiche de test','Montant HT':'10,25','TVA %':'20',Date:'2024-02-29',Statut:'Validé',_createdBy:'spoof'};
const validate=data=>validateNativeFields('ventes','Contrats de réservation',data);
let result=validate(base);assert(result.ok);assert(!('Statut' in result.data));assert(!('_createdBy' in result.data));
assert.equal(validate({...base,ChampInconnu:'test'}).error,'champ_hors_contrat');
assert.equal(validate({...base,'Montant HT':'Infinity'}).error,'champ_invalide');
assert.equal(validate({...base,Date:'2025-02-29'}).error,'champ_invalide');
assert.equal(validate({...base,Devise:'INCONNUE'}).error,'champ_invalide');
assert.equal(validate({...base,'Libellé':{nested:'test'}}).error,'champ_invalide');
assert(!validateNativeFields('compta','Écritures',base).ok);
assert(!validateNativeFields('constructor','prototype',base).ok);
assert(!recordContract('ventes','fantome'));
assert(historic.every(x=>x.mode==='draft_local_only'&&x.actions==='aucune API'));
console.log('ERP-01D-A contrats 288/288, 119 Preview génériques, 54 spécialisés, 115 brouillons locaux OK');
