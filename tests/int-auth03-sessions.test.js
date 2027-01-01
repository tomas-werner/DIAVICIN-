import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {registerSession,manageOwnSessions,touchSession} from '../api/_lib/session-store.js';
import {hashPassword,signSession,verifiedSession} from '../api/_lib/auth.js';
import {createHandler} from '../api/auth/sessions.js';
const db=new PGlite({extensions:{pgcrypto}}),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const a={companyId:id(1),userId:id(3),email:'a@example.invalid',product:'business',role:'viewer'},b={...a,userId:id(4),email:'b@example.invalid'},c={...a,companyId:id(2),userId:id(5),email:'c@example.invalid'};
const env={VERCEL_ENV:'preview',DIAVICIN_SESSION_SECRET:'fixture-only-not-a-real-secret'.repeat(2),DIAVICIN_USERS_JSON:JSON.stringify([{...a,passwordHash:hashPassword('fixture-only')}])};
const token=signSession(a,env),self=verifiedSession(token,env).payload;
const now=Date.now(),session=n=>({jti:id(n),iat:now,exp:now+28800000});
const other=session(10),other2=session(11),other3=session(12),foreign=session(20),foreign2=session(21);
const context=u=>db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[u.companyId,u.userId]);
const transaction=async(e,u,fn)=>{try{await context(u);return {ok:true,result:await fn(db)}}catch(err){return {ok:false,status:err.status,error:err.code}}};
const handler=createHandler({env,transaction});
async function call(method,body,headers={},h=handler){const response={setHeader(){},status(n){this.code=n;return this},json(x){return {code:this.code,...x}}};return h({method,body,headers:{cookie:'diavicin_session='+token,'x-diavicin-expected-identity':a.companyId+'|'+a.userId,...headers}},response)}
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int-auth02-sessions-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const company of [a.companyId,c.companyId])await db.query("insert into companies(id,name) values($1,'FICTIF')",[company]);
 for(const u of [a,b,c]){await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF',$3)",[u.userId,u.email,u.role]);await db.query("insert into memberships values($1,$2,$3)",[u.companyId,u.userId,u.role]);}
 await db.exec('set role diavicin_app');
 await context(a);for(const p of [self,other,other2,other3])await registerSession(db,a,p);
 await context(b);await registerSession(db,b,foreign);
 await context(c);await registerSession(db,c,foreign2);
 const r=await call('GET');assert.equal(r.code,200);assert.equal(r.sessions.length,4);assert.equal(r.sessions[0].current,true);assert.equal(r.sessions[0].jti,self.jti);assert(!JSON.stringify(r).includes(token));
 assert.equal((await call('POST',{action:'revoke_other',target:self.jti})).code,400);
 assert.equal((await call('POST',{action:'revoke_other',target:foreign.jti})).revoked,0);
 assert.equal((await call('POST',{action:'revoke_other',target:foreign2.jti})).revoked,0);
 assert.equal((await call('POST',{action:'revoke_other',target:other.jti})).revoked,1);
 assert.equal((await call('POST',{action:'revoke_other',target:other.jti})).revoked,0);
 assert.equal((await call('POST',{action:'revoke_others',target:other2.jti})).code,400);
 assert.equal((await call('POST',{action:'revoke_others',userId:b.userId})).code,400);
 assert.equal((await call('POST',{action:'revoke_others'},{origin:'https://evil.example.invalid',host:'preview.example.invalid'})).code,403);
 assert.equal((await call('GET',null,{'x-diavicin-expected-identity':'wrong'})).code,403);
 assert.equal((await call('GET',null,{cookie:''})).code,401);
 assert.equal((await call('GET',null,{},createHandler({env:{...env,VERCEL_ENV:'production'},transaction}))).code,503);
 assert.equal((await call('POST',{action:'revoke_others'})).revoked,2);
 assert.equal((await call('GET')).sessions.length,1);
 await context(a);assert(await touchSession(db,a,self));assert.equal(await touchSession(db,a,other2),false);
 await assert.rejects(manageOwnSessions(db,a,other,'revoke_others'),/session_revoquee_ou_inactive/);
 await context(b);assert(await touchSession(db,b,foreign));
 await context(c);assert(await touchSession(db,c,foreign2));
 console.log('INT-AUTH03 : gestion personnelle, refus A/B et autre sujet, révocation ciblée/globale sans session courante, origine, Preview uniquement OK');
}finally{await db.close()}
