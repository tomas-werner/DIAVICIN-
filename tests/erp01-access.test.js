import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {configuredUsers,hashPassword,signSession,verifySession,sessionFromRequest,authConfigured,requiresMfa} from '../api/_lib/auth.js';
import {base32Encode,totp} from '../api/_lib/mfa.js';
import {decideAccess} from '../api/_lib/abac.js';
import login from '../api/auth/login.js';
import logout from '../api/auth/logout.js';
import me from '../api/auth/me.js';
import records from '../api/records.js';
const pass=crypto.randomBytes(24).toString('hex'),passwordHash=hashPassword(pass);
const secret=crypto.randomBytes(32).toString('hex'),totpSecret=base32Encode(crypto.randomBytes(20));
const user={email:'admin@example.invalid',role:'admin',passwordHash,totpSecret,companyId:crypto.randomUUID(),userId:crypto.randomUUID()};
const env={DIAVICIN_SESSION_SECRET:secret,DIAVICIN_USERS_JSON:JSON.stringify([user])};
const now=Date.now();
assert(!authConfigured({...env,DIAVICIN_SESSION_SECRET:'short'}));
assert(!authConfigured({...env,DIAVICIN_USERS_JSON:JSON.stringify([user,user])}));
assert(!authConfigured({...env,DIAVICIN_USERS_JSON:JSON.stringify([{...user,role:'constructor'}])}));
assert(requiresMfa(configuredUsers(env)[0]));
assert.throws(()=>signSession(user,env,now));
const signed=signSession(user,env,now,{mfaVerified:true});
assert(verifySession(signed,env,now).mfa);
assert.equal(verifySession(signed+'.extra',env,now),null);
assert.equal(verifySession(signed,env,now-1),null);
assert.equal(verifySession(signed,env,now+28800000),null);
assert.equal(verifySession(signed,{...env,DIAVICIN_SESSION_REVOKED_BEFORE:String(now+1)},now),null);
for(const changed of [{role:'viewer'},{companyId:crypto.randomUUID()},{active:false},{passwordHash:hashPassword(crypto.randomBytes(16).toString('hex'))}]){
  assert.equal(verifySession(signed,{...env,DIAVICIN_USERS_JSON:JSON.stringify([{...user,...changed}])},now),null);
}
assert.equal(sessionFromRequest({headers:{cookie:'diavicin_session=%zz'}},env),null);
assert.equal(sessionFromRequest({headers:{cookie:'diavicin_session='+signed+'; diavicin_session='+signed}},env),null);
assert.equal(decideAccess({role:'admin'},'read',{companyId:user.companyId}).allowed,false);
assert.equal(decideAccess({role:'admin'},'read',{}, {requireCompanyId:true}).allowed,false);
function response(){return {code:0,body:null,headers:{},setHeader(k,v){this.headers[k]=v},status(s){this.code=s;return this},json(b){this.body=b;return this}};}
const old={...process.env};for(const k of Object.keys(process.env))if(k.startsWith('DIAVICIN_')||k==='DATABASE_URL')delete process.env[k];Object.assign(process.env,env);
try{
  let r=response();await login({method:'POST',headers:{'sec-fetch-site':'cross-site'},body:{email:user.email,password:pass}},r);assert.equal(r.code,403);
  r=response();await login({method:'POST',headers:{},body:{email:user.email,password:pass}},r);assert.equal(r.code,401);assert.equal(r.headers['Set-Cookie'],undefined);
  const code=totp(totpSecret);
  r=response();await login({method:'POST',headers:{},body:{email:user.email,password:pass,totp:code}},r);assert.equal(r.code,200);assert.match(r.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Strict/);
  const cookie=r.headers['Set-Cookie'].split(';')[0];
  r=response();await login({method:'POST',headers:{},body:{email:user.email,password:pass,totp:code}},r);assert.equal(r.code,401);
  r=response();await records({method:'POST',headers:{cookie},body:{action:'transition',transition:'approve',record:{status:'En attente validation',createdBy:'fake@example.invalid'}}},r);assert.equal(r.code,503);assert.equal(r.body.ok,false);
  r=response();await records({method:'PUT',headers:{cookie}},r);assert.equal(r.code,405);
  r=response();await logout({method:'GET',headers:{}},r);assert.equal(r.code,405);
  r=response();await logout({method:'POST',headers:{origin:'https://attacker.invalid',host:'example.invalid'}},r);assert.equal(r.code,403);
  r=response();await logout({method:'POST',headers:{cookie}},r);assert.equal(r.code,200);assert.match(r.headers['Set-Cookie'],/Max-Age=0/);
  r=response();await me({method:'POST',headers:{cookie}},r);assert.equal(r.code,405);
}finally{for(const k of Object.keys(process.env))if(!(k in old))delete process.env[k];Object.assign(process.env,old);}
console.log('ERP-01A accès/session/MFA OK');
