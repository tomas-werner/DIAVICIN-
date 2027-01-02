// Real default handlers, local TLS, independent PostgreSQL connection. No injected authorization.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:https';
import {actor,id,seed,migrate} from '../tests/helpers/preview.mjs';
import {cluster} from '../tests/helpers/native.mjs';
import {hashPassword} from '../api/_lib/auth.js';
import {base32Encode,totp} from '../api/_lib/mfa.js';
import loginHandler from '../api/auth/login.js';
import logoutHandler from '../api/auth/logout.js';
import meHandler from '../api/auth/me.js';
import sessionsHandler from '../api/auth/sessions.js';
import recoveryCodesHandler from '../api/auth/recovery-codes.js';
import recoverHandler from '../api/auth/recover.js';
import recordsHandler from '../api/records.js';

if(!process.argv.includes('--child')){
 await cluster(async({connect,tlsFixture})=>{
   const owner=await connect();await migrate(sql=>owner.query(sql));await seed(owner);
   await owner.query("insert into records(id,company_id,module,form,status) values($1,$2,'stock','Lots / unités','Validé')",[id(777),id(1)]);
   const t=await tlsFixture();
   const out=execFileSync(process.execPath,[new URL(import.meta.url).pathname,'--child'],{
      env:{PATH:process.env.PATH,NODE_EXTRA_CA_CERTS:t.cert,DIAVICIN_TEST_CERT:t.cert,DIAVICIN_TEST_KEY:t.key,DATABASE_URL:t.url,VERCEL_ENV:'preview',DIAVICIN_DB_PREVIEW_ENABLED:'1'},
      encoding:'utf8',timeout:120000,stdio:['ignore','pipe','pipe']});
   console.log(out.trim());
   const counts=(await owner.query("select (select count(*)::int from record_lot_claims) claims,(select count(*)::int from audit_events) audit,(select count(*)::int from auth_sessions) sessions,(select count(*)::int from auth_security_events) security_events")).rows[0];
   assert.equal(counts.claims,1);assert(counts.audit>=3&&counts.sessions>=6&&counts.security_events>=2);
   console.log('P0 HTTP PostgreSQL persisted',JSON.stringify(counts));
 },{tls:true});
}else{
 const db=new URL(process.env.DATABASE_URL);
 assert.equal(db.hostname,'127.0.0.1');assert.equal(db.username,'diavicin_app');assert.equal(db.pathname,'/postgres');
 assert(process.env.DIAVICIN_TEST_CERT&&process.env.DIAVICIN_TEST_KEY);
 const password=randomBytes(32).toString('hex'),factor=base32Encode(randomBytes(20));
 const users=[actor(11),actor(13,'reviewer'),actor(14,'editor'),actor(24,'editor')];
 process.env.DIAVICIN_SESSION_SECRET=randomBytes(48).toString('hex');
 process.env.DIAVICIN_USERS_JSON=JSON.stringify(users.map(u=>({...u,name:'FICTIF',company:'FICTIF',passwordHash:hashPassword(password),...(u.role==='admin'?{totpSecret:factor}:{})})));
 const routes={'/api/auth/login':loginHandler,'/api/auth/logout':logoutHandler,'/api/auth/me':meHandler,'/api/auth/sessions':sessionsHandler,'/api/auth/recovery-codes':recoveryCodesHandler,'/api/auth/recover':recoverHandler,'/api/records':recordsHandler};
 const server=createServer({key:readFileSync(process.env.DIAVICIN_TEST_KEY),cert:readFileSync(process.env.DIAVICIN_TEST_CERT)},async(req,res)=>{
   try{
    const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>65536){res.writeHead(413);res.end();return}chunks.push(chunk)}
    const url=new URL(req.url,'https://127.0.0.1');
    req.query=Object.fromEntries(url.searchParams);
    req.body=chunks.length?JSON.parse(Buffer.concat(chunks).toString()):undefined;
    const api=routes[url.pathname];if(!api){res.writeHead(404);res.end();return}
    res.status=n=>{res.statusCode=n;return res};res.json=x=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(x));return res};
    await api(req,res);
   }catch{if(!res.headersSent)res.writeHead(500);res.end()}
 });
 await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
 const origin='https://127.0.0.1:'+server.address().port;
 async function call(path,{method='GET',cookie,body,user,headers={}}={}){
  const response=await fetch(origin+path,{method,headers:{'Content-Type':'application/json',Origin:origin,...(cookie?{Cookie:cookie}:{}),...(user?{'X-Diavicin-Expected-Identity':user.companyId+'|'+user.userId}:{}),...headers},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json();return {status:response.status,data,cookie:response.headers.get('set-cookie')?.split(';')[0],cookieFlags:response.headers.get('set-cookie')};
 }
 const [admin,reviewer,editor,other]=users;
 async function login(u,code){return call('/api/auth/login',{method:'POST',body:{email:u.email,password,...(code?{totp:code}:{})}})}
 const ok=(r,status=200)=>{assert.equal(r.status,status,JSON.stringify({status:r.status,error:r.data.error}));assert.equal(r.data.ok,true);return r};
 const denied=(r,status)=>{assert.equal(r.status,status,JSON.stringify({status:r.status,error:r.data.error}));assert.equal(r.data.ok,false)};
 try{
  denied(await call('/api/records'),401);
  denied(await call('/api/auth/login',{method:'POST',headers:{Origin:'https://other.invalid'},body:{email:editor.email,password}}),403);
  const aa=ok(await login(admin,totp(factor)));assert.match(aa.cookieFlags,/HttpOnly; Secure; SameSite=Strict/);
  denied(await login(admin,totp(factor)),401);
  const rr=ok(await login(reviewer)),x=ok(await login(other)),e1=ok(await login(editor)),e2=ok(await login(editor)),e3=ok(await login(editor));
  const list=ok(await call('/api/auth/sessions',{cookie:e1.cookie,user:editor}));
  assert.equal(list.data.sessions.length,3);
  const target=list.data.sessions.find(s=>!s.current).jti;
  assert.equal(ok(await call('/api/auth/sessions',{method:'POST',cookie:e1.cookie,user:editor,body:{action:'revoke_other',target}})).data.revoked,1);
  assert.equal(ok(await call('/api/auth/sessions',{method:'POST',cookie:e1.cookie,user:editor,body:{action:'revoke_others'}})).data.revoked,1);
  for(const e of [e2,e3])assert.equal(ok(await call('/api/auth/me',{cookie:e.cookie})).data.user,null);
  denied(await call('/api/records',{cookie:e1.cookie}),403);
  denied(await call('/api/records',{method:'POST',cookie:e1.cookie,body:{module:'crm',form:'Prospects',data:{'Référence':'FICTIF-REFUS'}}}),403);
  const created=ok(await call('/api/records',{method:'POST',cookie:e1.cookie,user:editor,body:{module:'crm',form:'Prospects',data:{'Référence':'FICTIF-P0','Libellé':'Fictif'}}}),201);
  const rid=created.data.record.id;
  const updated=ok(await call('/api/records',{method:'PATCH',cookie:e1.cookie,user:editor,body:{id:rid,version:1,data:{'Référence':'FICTIF-P0','Libellé':'Modifié'}}}));
  assert.equal(updated.data.record.id,rid);
  denied(await call('/api/records',{cookie:x.cookie,user:editor}),403);
  assert.equal(ok(await call('/api/records?module=crm&form=Prospects',{cookie:x.cookie,user:other})).data.records.length,0);
  const reserve=(r,u,ref)=>call('/api/records',{method:'POST',cookie:r.cookie,user:u,body:{module:'crm',form:'Réservations',lotId:id(777),data:{'Référence':ref,'Libellé':'Fictif'}}});
  const claims=await Promise.all([reserve(e1,editor,'FICTIF-A'),reserve(rr,reviewer,'FICTIF-B')]);assert.deepEqual(claims.map(r=>r.status).sort(),[201,409]);
  const issue=ok(await call('/api/auth/recovery-codes',{method:'POST',cookie:aa.cookie,user:admin,body:{password}}));assert.equal(issue.data.codes.length,8);
  const recover=()=>call('/api/auth/recover',{method:'POST',body:{email:admin.email,password,code:issue.data.codes[0]}});
  const recovered=await Promise.all([recover(),recover()]);assert.deepEqual(recovered.map(r=>r.status).sort(),[200,401]);
  const a2=recovered.find(r=>r.status===200);
  assert.equal(ok(await call('/api/auth/me',{cookie:aa.cookie})).data.user,null);
  assert.equal(ok(await call('/api/auth/me',{cookie:a2.cookie})).data.user.userId,admin.userId);
  ok(await call('/api/auth/logout',{method:'POST',cookie:a2.cookie}));assert.equal(ok(await call('/api/auth/me',{cookie:a2.cookie})).data.user,null);
  // Real TLS, signed cookies, durable login limits for a known identity.
  for(let i=0;i<7;i++)denied(await call('/api/auth/login',{method:'POST',body:{email:other.email,password:'incorrect-test'}}),401);
  denied(await login(other),429);
  console.log('P0: HTTPS + TLS PostgreSQL vérifiés, handlers défaut, auth réelle synthétique, MFA anti-rejeu, révocation, récupération concurrente, RLS et réservation concurrente.');
 }finally{server.closeAllConnections();await new Promise(ok=>server.close(ok))}
}
