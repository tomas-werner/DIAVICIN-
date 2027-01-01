import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {RECORD_FORMS} from '../api/_lib/record-catalog.js';
import {recordContract,needsLotClaim} from '../api/_lib/record-contract.js';
const ctx=vm.createContext({window:{},URLSearchParams});
for(const f of ['catalog.js','records-preview.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_RECORDS_PREVIEW,catalog=ctx.window.DIAVICIN_CATALOG;
const id='11111111-1111-4111-8111-111111111111',user={product:'business',companyId:id,userId:id,permissions:['read','update']};
const me={ok:true,user},success={ok:true,durable:true,record:{id,status:'Brouillon',row_version:2}};
function simulate(...responses){const calls=[];return{calls,fetch:async(url,opts)=>{calls.push({url,opts});const x=responses.shift();if(!x)throw Error('appel inattendu');return{ok:x.ok,status:x.ok?200:409,json:async()=>x};}};}
let n=0;
for(const [module,forms] of Object.entries(RECORD_FORMS))for(const form of forms){
 if(!needsLotClaim(module,form))continue;n++;
 const context={module,form,identity:api.sessionKey(user)},fields=recordContract(module,form).fields.map(([name,type])=>({name,type}));
 const data={Référence:'FICTIF',Libellé:'Fiche fictive'};
 const locked=fields.filter(f=>f.name!=='Référence'&&api.lockedField(context,f.name));
 for(const field of locked)data[field.name]='LOT-FICTIF';
 const record={id,module,form,status:'Brouillon',row_version:1,data,editable:true};
 assert(api.canEdit(catalog,context,record));
 let f=simulate(me,success);await api.update(f.fetch,catalog,context,record,fields,{...data,Libellé:'Correction fictive'});
 const body=JSON.parse(f.calls[1].opts.body);assert(!Object.hasOwn(body,'lotId'));for(const field of locked)assert.equal(body.data[field.name],data[field.name]);
 for(const field of locked){f=simulate();await assert.rejects(api.update(f.fetch,catalog,context,record,fields,{...data,[field.name]:'AUTRE'}),/lot_canonique_immuable/);assert.equal(f.calls.length,0);}
}
assert.equal(n,5);assert(!api.lockedField({module:'crm',form:'Prospects'},'Lot'));
console.log('INT-01F édition canonique : 5 contrats, identité de lot immuable OK');
