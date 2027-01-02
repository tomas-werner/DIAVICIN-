import assert from 'node:assert/strict';
import {actor} from './helpers/preview.mjs';
import {financeReadHandler} from '../api/finance-read.js';
import {portalHandler} from '../api/portal.js';
import {saasHandler} from '../api/saas.js';
import {ops03Handler} from '../api/ops03.js';
import {exactCents} from '../api/_lib/modules/finance.js';
assert.equal(exactCents('1.13'),113n);assert.equal(exactCents('0.01'),1n);
assert.equal(exactCents('9999999999999999.99'),999999999999999999n);
for(const v of [null,'1.1','2.345','-1.00','1e2'])assert.equal(exactCents(v),null);
let connects=0;
for(const [factory,product,flag] of [[financeReadHandler,'business','FINANCE_READ'],[ops03Handler,'business','OPS03'],[portalHandler,'portal','PORTAL'],[saasHandler,'saas','SAAS']]){
 const u=actor(11,'admin',product),headers={'x-diavicin-expected-identity':u.companyId+'|'+u.userId};
 const env={VERCEL_ENV:'preview',DATABASE_URL:'fixture',DIAVICIN_DB_PREVIEW_ENABLED:'1',['DIAVICIN_'+flag+'_PREVIEW_ENABLED']:'1'};
 const refused=async (code,over={},identity=u,settings=env)=>{
  const fn=factory({authorize:async()=>identity,env:settings,connect:async()=>{connects++;throw Error('connexion inattendue')}});
  const res={setHeader(k,v){assert.deepEqual([k,v],['Cache-Control','no-store'])},status(status){this.code=status;return this},json(result){this.result=result}};
  await fn({method:'GET',headers,query:{},...over},res);assert.equal(res.code,code);assert.equal(res.result.ok,false);
 };
 await refused(405,{method:'DELETE'});await refused(403,{headers:{}});
 await refused(403,{}, {...u,product:product==='business'?'portal':'business'});
 await refused(503,{},u,{...env,VERCEL_ENV:'production'});
 await refused(503,{},u,{...env,['DIAVICIN_'+flag+'_PREVIEW_ENABLED']:'0'});
}
assert.equal(connects,0);
console.log('REC04 — refus avant connexion sur quatre routes intégrées, centimes exacts');
