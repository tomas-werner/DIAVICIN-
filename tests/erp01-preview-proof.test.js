import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {readiness,runProof,CHECKS} from '../tools/erp01-preview-proof.mjs';
const a=crypto.randomUUID(),b=crypto.randomUUID();
const fixture=(id,role,n)=>({companyId:id,userId:crypto.randomUUID(),role,product:'business',email:n+'@example.invalid'});
const users={aEditor:fixture(a,'editor','fixture1'),aReviewer:fixture(a,'reviewer','fixture2'),bEditor:fixture(b,'editor','fixture3')};
const env={VERCEL_ENV:'preview',DIAVICIN_RECIPE_DISPOSABLE:'yes',DIAVICIN_DB_PREVIEW_ENABLED:'1',DATABASE_URL:'fixture-no-connection',DIAVICIN_RECIPE_USERS_JSON:JSON.stringify(users)};
let calls=0;const db=async()=>{calls++;throw new Error('appel_interdit');};
assert.equal(CHECKS.length,12);assert(!readiness({}).ready);assert(readiness(env).ready);
for(const changed of [{VERCEL_ENV:'production'},{DIAVICIN_RECIPE_DISPOSABLE:'no'},{DATABASE_URL:''},{DIAVICIN_RECIPE_USERS_JSON:'{}'},{DIAVICIN_RECIPE_USERS_JSON:JSON.stringify({...users,bEditor:{...users.bEditor,companyId:a}})},{DIAVICIN_RECIPE_USERS_JSON:JSON.stringify({...users,aEditor:{...users.aEditor,email:'non-fictif@invalid.test'}})}]){
 const r=await runProof({...env,...changed},{execute:true,db});assert(!r.ready);assert(!r.executed);
}
const p=await runProof(env,{execute:false,db});assert(p.ready);assert(!p.executed);assert.equal(calls,0);assert(!p.productionAuthorized);
assert(!JSON.stringify(p).includes(users.aEditor.email));
console.log('ERP-01D-B recette 12 preuves, garde Preview fictive et dry-run OK');
