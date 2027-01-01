import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {recordContract} from '../api/_lib/record-contract.js';
import {listRecords} from '../api/_lib/record-store.js';
const ctx=vm.createContext({window:{},URLSearchParams});
for(const f of ['catalog.js','records-preview.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_RECORDS_PREVIEW,catalog=ctx.window.DIAVICIN_CATALOG;
const id='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
const user={product:'business',companyId:id,userId:id,role:'admin',permissions:['read','update']};
const context={module:'crm',form:'Prospects',identity:api.sessionKey(user)},data={Référence:'FICTIF',Libellé:'Fiche fictive'};
const record={id,module:context.module,form:context.form,status:'Brouillon',row_version:1,data,editable:true};
const fields=recordContract(context.module,context.form).fields.map(([name,type])=>({name,type}));
const me={ok:true,user},success={ok:true,durable:true,record:{id,status:'Brouillon',row_version:2}};
function simulate(...responses){const calls=[];return{calls,fetch:async(url,opts)=>{calls.push({url,opts});const x=responses.shift();if(!x)throw Error('appel inattendu');return {ok:x.ok,status:x.ok?200:409,json:async()=>x};}};}
let f=simulate(me,success);assert.equal(await api.update(f.fetch,catalog,context,record,fields,data),success.record);assert.equal(f.calls[1].opts.method,'PATCH');assert.deepEqual(JSON.parse(f.calls[1].opts.body),{id,version:1,data});
for(const rec of [{...record,editable:false},{...record,status:'Validé'},{...record,module:'rh'},{...record,row_version:0}]){
 f=simulate();await assert.rejects(api.update(f.fetch,catalog,context,rec,fields,data),/edition_non_autorisee/);assert.equal(f.calls.length,0);
}
f=simulate();await assert.rejects(api.update(f.fetch,catalog,context,record,fields,{...data,Référence:'AUTRE'}),/reference_immuable/);
f=simulate(me,{ok:false,error:'version_obsolete'});await assert.rejects(api.update(f.fetch,catalog,context,record,fields,data),/version_obsolete/);assert.equal(f.calls.length,2);
f=simulate(me,{...success,record:{...success.record,row_version:9}});await assert.rejects(api.update(f.fetch,catalog,context,record,fields,data),/ecriture_a_verifier/);
const dbRows=[{...record,created_by:id},{...record,created_by:other},{...record,created_by:id,status:'Validé'}];
const listed=await listRecords({query:async()=>({rows:dbRows})},user,{module:context.module,form:context.form});
assert.deepEqual(listed.records.map(x=>x.editable),[true,false,false]);assert(listed.records.every(x=>!Object.hasOwn(x,'created_by')));
console.log('INT-01C édition : créateur masqué, version optimiste et refus statut/identité OK');
