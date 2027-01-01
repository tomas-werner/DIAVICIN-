import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {admitAttempt,registerSession,touchSession,revokeSession,sessionTransaction} from '../api/_lib/session-store.js';
import {activeSession,hashPassword,signSession} from '../api/_lib/auth.js';
const db=new PGlite({extensions:{pgcrypto}}),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const a={companyId:id(1),userId:id(3),email:'a@example.invalid',product:'business',role:'editor'},b={...a,companyId:id(2),userId:id(4),email:'b@example.invalid'};
try{
 for(const f of ['schema','rls-force-proof','erp01b-preview','int-auth02-sessions-preview'])await db.exec(readFileSync(new URL('../db/'+f+'.sql',import.meta.url),'utf8'));
 for(const u of [a,b]){
  await db.query("insert into companies(id,name) values($1,'FICTIF')",[u.companyId]);
  await db.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF',$3)",[u.userId,u.email,u.role]);
  await db.query("insert into memberships values($1,$2,$3)",[u.companyId,u.userId,u.role]);
 }
 await db.exec('set role diavicin_app');
 const ctx=async u=>db.query("select set_config('app.company_id',$1,false),set_config('app.user_id',$2,false)",[u.companyId,u.userId]);
 await ctx(a);
 for(let i=0;i<8;i++)assert(await admitAttempt(db,a));
 assert.equal(await admitAttempt(db,a),false);
 const now=Date.now(),p={jti:id(10),iat:now,exp:now+28800000},p2={...p,jti:id(11)};
 await registerSession(db,a,p,123);
 await assert.rejects(registerSession(db,a,p2,123),/code_mfa_rejoue/);
 await registerSession(db,a,p2,124);
 assert(await touchSession(db,a,p));assert(await touchSession(db,a,p2));
 await revokeSession(db,a,p);assert.equal(await touchSession(db,a,p),false);assert(await touchSession(db,a,p2));
 await assert.rejects(db.query('update auth_sessions set revoked_at=null where jti=$1',[p.jti]),e=>e.code==='42501');
 const stale={jti:id(12),iat:now-16*60000,exp:now-16*60000+28800000};
 await registerSession(db,a,stale);assert.equal(await touchSession(db,a,stale),false);
 await ctx(b);assert(await admitAttempt(db,b));assert.equal(await touchSession(db,a,p2),false);
 assert.equal((await db.query('select jti from auth_sessions')).rows.length,0);
 await ctx(a);
 const testEnv={VERCEL_ENV:'preview'};
 const mockedDb=async(e,fn)=>({ok:true,result:await fn(db)});
 assert.equal((await sessionTransaction(testEnv,a,c=>touchSession(c,a,p2),mockedDb)).result,true);
 assert.equal((await sessionTransaction({...testEnv,VERCEL_ENV:'production'},a,()=>true,mockedDb)).ok,false);
 const env={VERCEL_ENV:'preview',DIAVICIN_SESSION_SECRET:'x'.repeat(32),DIAVICIN_USERS_JSON:JSON.stringify([{...a,passwordHash:hashPassword('fixture-only')}])};
 const token=signSession(a,env);const r=await activeSession({headers:{cookie:'diavicin_session='+token}},env);assert.equal(r.ok,false);assert.equal(r.error,'base_non_configuree');
 console.log('INT-AUTH02 limite 8/15 min, rejeu MFA, sessions séparées, révocation et inactivité, RLS et refus Preview sans base OK');
}finally{await db.close()}
