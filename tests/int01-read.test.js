import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {RECORD_FORMS} from '../api/_lib/record-catalog.js';
import {allowedForm} from '../api/_lib/record-contract.js';
const ctx=vm.createContext({window:{},URLSearchParams});
for(const f of ['catalog.js','records-preview.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);
const api=ctx.window.DIAVICIN_RECORDS_PREVIEW,catalog=ctx.window.DIAVICIN_CATALOG;
let eligible=0;for(const [m,forms] of Object.entries(RECORD_FORMS))for(const f of forms){assert.equal(api.eligible(catalog,m,f),allowedForm(m,f));eligible+=Number(api.eligible(catalog,m,f));}
assert.equal(eligible,119);assert(!api.eligible(catalog,'diavifin','x'));assert(!api.eligible(catalog,'crm','x'));
const id='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
const user={product:'business',companyId:id,userId:other,permissions:['read']};
const me={ok:true,user},r={module:'crm',form:'Prospects',id,row_version:1,status:'Brouillon',data:{Référence:'FICTIF',Libellé:'Fiche fictive'}};
const context={module:r.module,form:r.form,identity:api.sessionKey(user)};
const ok={ok:true,durable:true,records:[r]};
function simulate(...responses){const calls=[];return {calls,fetch:async(url,opts)=>{calls.push(url);assert.equal(opts.credentials,'same-origin');assert.equal(opts.cache,'no-store');const x=responses.shift();if(!x)throw Error('appel inattendu');return {ok:x.ok,status:x.ok?200:503,json:async()=>x};}};}
let f=simulate(me,ok,me);assert.equal((await api.list(f.fetch,catalog,context))[0],r);assert.equal(f.calls[1],'/api/records?module=crm&form=Prospects&offset=0&limit=50');
f=simulate({ok:true,user:null});await assert.rejects(api.list(f.fetch,catalog,context),/session_non_autorisee/);assert.equal(f.calls.length,1);
for(const data of [{...ok,durable:false},{...ok,records:[{...r,form:'fantome'}]},{...ok,records:[{...r,row_version:0}]}]){
 f=simulate(me,data);await assert.rejects(api.list(f.fetch,catalog,context),/reponse_durable_invalide/);}
f=simulate(me,{ok:false,error:'base_non_configuree'});await assert.rejects(api.list(f.fetch,catalog,context),/base_non_configuree/);assert.equal(f.calls.length,2);
f=simulate(me,ok,{ok:true,user:{...user,userId:id}});await assert.rejects(api.list(f.fetch,catalog,context),/session_modifiee/);
f=simulate();await assert.rejects(api.list(f.fetch,catalog,{...context,module:'rh'}),/formulaire_non_raccorde/);assert.equal(f.calls.length,0);
const panel=fs.readFileSync(new URL('../public/records-preview-panel.js',import.meta.url),'utf8');assert(!/localStorage|innerHTML/.test(panel));assert(panel.includes('token!==generation'));assert(panel.includes('textContent'));
console.log('INT-01A lecture isolée : 119 contrats, erreurs, identité et absence de fallback OK');
