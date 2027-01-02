import assert from 'node:assert/strict';
import {base32Encode,recoveryCodes,hashRecovery} from '../api/_lib/mfa.js';
import {admitRecoveryAttempt,recoveryIdentityHash,recoverSession,replaceRecoveryCodes} from '../api/_lib/recovery-store.js';
import {hashPassword,signSession} from '../api/_lib/auth.js';
import {createHandler as createRecoveryHandler} from '../api/auth/recover.js';
import {createHandler as createIssueHandler} from '../api/auth/recovery-codes.js';

const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const user={companyId:id(1),userId:id(2),email:'admin@example.invalid',product:'business',role:'admin'};
const secret='fixture-only-secret-never-deployed'.repeat(2);
const env={VERCEL_ENV:'preview',DIAVICIN_SESSION_SECRET:secret,DIAVICIN_USERS_JSON:JSON.stringify([{...user,passwordHash:hashPassword('fixture-password'),totpSecret:base32Encode(Buffer.alloc(20,7))}])};
const codes=recoveryCodes(),canonical=codes[0].replaceAll('-','');
assert.equal(codes.length,8);assert.equal(new Set(codes).size,8);assert.equal(canonical.length,32);
assert.equal(hashRecovery(codes[0]),hashRecovery(canonical.toLowerCase()));
assert.throws(()=>hashRecovery('123456'));
const keyed=recoveryIdentityHash(' Admin@example.invalid ',secret);
assert.equal(keyed,recoveryIdentityHash('admin@example.invalid',secret));
assert.notEqual(keyed,recoveryIdentityHash('other@example.invalid',secret));
assert(!keyed.includes('admin'));

let count=0;
const throttleClient={async query(sql){
 if(sql.startsWith('delete from public.auth_recovery_attempts'))return {rows:[]};
 if(sql.includes('insert into public.auth_recovery_attempts')){if(count>=8)return {rows:[]};count++;return {rows:[{attempts:count}]};}
 throw new Error('requete_recuperation_inattendue');
}};
for(let i=0;i<8;i++)assert.equal(await admitRecoveryAttempt(throttleClient,keyed),true);
assert.equal(await admitRecoveryAttempt(throttleClient,keyed),false);

let consumed=false;const calls=[],issued=[];
const client={async query(sql,params=[]){
 calls.push(sql);
 if(sql.includes('update public.auth_recovery_codes set consumed_at')){
  if(!consumed&&params[2]===hashRecovery(codes[0])){consumed=true;return {rows:[{code_hash:params[2]}]};}
  return {rows:[]};
 }
 if(sql.includes('insert into public.auth_recovery_codes')){issued.push(params[2]);return {rows:[]};}
 return {rows:[]};
}};
assert.deepEqual(await replaceRecoveryCodes(client,user,codes),{issued:8});
assert.equal(new Set(issued).size,8);assert(!issued.includes(codes[0]));
const token=signSession(user,env,Date.now(),{mfaVerified:true});
const payload=JSON.parse(Buffer.from(token.split('.')[0],'base64url').toString());
assert.equal(await recoverSession(client,user,payload,codes[0]),true);
assert.equal(await recoverSession(client,user,payload,codes[0]),false);
const consumeAt=calls.findIndex(s=>s.includes('update public.auth_recovery_codes set consumed_at'));
const revokeAt=calls.findIndex(s=>s.includes('update public.auth_sessions set revoked_at'));
const registerAt=calls.findIndex(s=>s.includes('insert into public.auth_sessions'));
assert(consumeAt>=0&&consumeAt<revokeAt&&revokeAt<registerAt);
assert(calls.filter(s=>s.includes('insert into public.auth_security_events')).length>=3);

function response(){return {headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.code=n;return this;},json(body){return {code:this.code,headers:this.headers,...body};}};}
let callbackCalls=0,allow=true,routeConsumed=false,issuedByRoute=[];
const fakeTransaction=async(_env,_user,fn)=>{callbackCalls++;const c={async query(sql,params=[]){
 if(sql.includes('insert into public.auth_recovery_attempts'))return {rows:allow?[{attempts:1}]:[]};
 if(sql.includes('update public.auth_recovery_codes set consumed_at')){if(!routeConsumed&&params[2]===hashRecovery(codes[0])){routeConsumed=true;return {rows:[{code_hash:params[2]}]};}return {rows:[]};}
 if(sql.includes('update public.auth_sessions set last_seen'))return {rows:[{jti:id(4)}]};
 if(sql.includes('insert into public.auth_recovery_codes')){issuedByRoute.push(params[2]);return {rows:[]};}
 return {rows:[]};
}};return {ok:true,result:await fn(c)};};
const recover=createRecoveryHandler({env,transaction:fakeTransaction});
const blocked=await recover({method:'POST',body:{email:user.email,password:'fixture-password',code:codes[2]},headers:{}},response());
assert.equal(blocked.code,401);assert.equal(blocked.error,'identifiants_ou_recuperation_invalides');
const denied=await recover({method:'POST',body:{email:user.email,password:'fixture-password',code:codes[2]},headers:{origin:'https://evil.invalid',host:'preview.invalid'}},response());
assert.equal(denied.code,403);
const recovered=await recover({method:'POST',body:{email:user.email,password:'fixture-password',code:codes[0]},headers:{}},response());
assert.equal(recovered.code,200);assert.equal(recovered.recovered,true);assert.equal(recovered.mfa,true);assert.equal(recovered.headers['Set-Cookie'].includes('HttpOnly'),true);
assert(!JSON.stringify(recovered).includes(hashRecovery(codes[0])));
const replay=await recover({method:'POST',body:{email:user.email,password:'fixture-password',code:codes[0]},headers:{}},response());assert.equal(replay.code,401);
allow=false;const limited=await recover({method:'POST',body:{email:'unknown@example.invalid',password:'fixture-password',code:codes[2]},headers:{}},response());
assert.equal(limited.code,429);assert.equal(limited.error,'trop_de_tentatives');

const issue=createIssueHandler({env,transaction:fakeTransaction});
const issueDenied=await issue({method:'POST',body:{password:'wrong'},headers:{cookie:'diavicin_session='+token,'x-diavicin-expected-identity':user.companyId+'|'+user.userId}},response());
assert.equal(issueDenied.code,401);
allow=true;const beforeIssue=callbackCalls;const issuedResponse=await issue({method:'POST',body:{password:'fixture-password'},headers:{cookie:'diavicin_session='+token,'x-diavicin-expected-identity':user.companyId+'|'+user.userId}},response());
assert.equal(callbackCalls-beforeIssue,1);
assert.equal(issuedResponse.code,200);assert.equal(issuedResponse.codes.length,8);assert.equal(issuedResponse.shownOnce,true);assert.equal(issuedByRoute.length,8);
assert(!issuedResponse.codes.some(code=>issuedByRoute.includes(code)));
console.log('INT-AUTH04 : codes forts haches, limite inconnus, consommation atomique/idempotente, session revoquee, code affiche une fois OK');
