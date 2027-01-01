import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {expectedIdentityMatches} from '../api/records.js';
import {RECORD_FORMS} from '../api/_lib/record-catalog.js';
import {allowedForm,needsLotClaim,recordContract,validateNativeFields} from '../api/_lib/record-contract.js';
const ctx=vm.createContext({window:{},URLSearchParams});
for(const f of ['catalog.js','records-preview.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_RECORDS_PREVIEW,catalog=ctx.window.DIAVICIN_CATALOG;
let eligible=0;for(const [m,forms] of Object.entries(RECORD_FORMS))for(const f of forms){assert.equal(api.canCreate(catalog,m,f),allowedForm(m,f)&&!needsLotClaim(m,f));eligible+=Number(api.canCreate(catalog,m,f));}
assert.equal(eligible,114);
const id='11111111-1111-4111-8111-111111111111',user={product:'business',companyId:id,userId:id,permissions:['read','create']};
const me={ok:true,user},record={id,status:'Brouillon',row_version:1},success={ok:true,durable:true,record};
const context={module:'crm',form:'Prospects',identity:api.sessionKey(user)};
const fields=recordContract(context.module,context.form).fields.map(([name,type])=>({name,type}));
const values={Référence:'FICTIF',Libellé:'Fiche synthétique'};
function simulate(...responses){const calls=[];return{calls,fetch:async(url,opts)=>{calls.push({url,opts});const x=responses.shift();if(!x)throw Error('appel inattendu');return {ok:x.ok,status:x.ok?200:409,json:async()=>x};}};}
let f=simulate(me,success);assert.equal(await api.create(f.fetch,catalog,context,fields,values),record);
const p=JSON.parse(f.calls[1].opts.body);assert.deepEqual(p,{module:context.module,form:context.form,data:values});assert.equal(f.calls[1].opts.method,'POST');assert.equal(f.calls[1].opts.headers['X-Diavicin-Expected-Identity'],context.identity);assert(expectedIdentityMatches(user,context.identity));assert(!expectedIdentityMatches({...user,userId:'other'},context.identity));assert(!expectedIdentityMatches(user,[context.identity]));assert(validateNativeFields(p.module,p.form,p.data).ok);
for(const bad of [{...values,Statut:'Validé'},{...values,_createdBy:'x'},{...values,Libellé:''}]){f=simulate();await assert.rejects(api.create(f.fetch,catalog,context,fields,bad));assert.equal(f.calls.length,0);}
f=simulate({ok:true,user:{...user,permissions:['read']}});await assert.rejects(api.create(f.fetch,catalog,context,fields,values),/session_non_autorisee/);assert.equal(f.calls.length,1);
f=simulate(me,{ok:false,error:'reference_deja_utilisee'});await assert.rejects(api.create(f.fetch,catalog,context,fields,values),/reference_deja_utilisee/);assert.equal(f.calls.length,2);
f=simulate(me,{...success,durable:false});await assert.rejects(api.create(f.fetch,catalog,context,fields,values),/ecriture_a_verifier/);assert.equal(f.calls.length,2);
f=simulate();await assert.rejects(api.create(f.fetch,catalog,{...context,form:'Réservations'},fields,values),/creation_non_raccordee/);assert.equal(f.calls.length,0);
console.log('INT-01B création : 114 contrats, validation/permissions et aucun retry OK');
