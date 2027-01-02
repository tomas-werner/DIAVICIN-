import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {cluster} from '../tests/helpers/native.mjs';
import {id,actor,scoped,migrate,migrations,seed} from '../tests/helpers/preview.mjs';
import {proveLedger} from '../tests/helpers/ledger.mjs';
import {withDb} from '../api/_lib/db.js';
import {createRecord} from '../api/_lib/record-store.js';
import {operation} from '../api/_lib/modules/index.js';
import {recoverSession,replaceRecoveryCodes,lockRecovery} from '../api/_lib/recovery-store.js';
import {recoveryCodes} from '../api/_lib/mfa.js';

await cluster(async({connect,snapshot,restore})=>{
 const admin=await connect();
 const version=(await admin.query('show server_version')).rows[0].server_version;
 await migrate(s=>admin.query(s));await seed(admin);
 // Une seconde base s'arrête au jalon REC03 et reprend avec des lignes préexistantes.
 await cluster(async({connect:priorConnect})=>{
 const prior=await priorConnect();
 for(const [index,name] of migrations.entries()){
   if(index===20){
     await seed(prior);
     await prior.query("insert into records(company_id,module,form) values($1,'crm','Prospects')",[id(1)]);
   }
   await prior.query(readFileSync(new URL('../db/'+name+'.sql',import.meta.url),'utf8'));
 }
 const catalog=async c=>(await c.query(`select table_name,column_name,data_type,is_nullable
   from information_schema.columns where table_schema='public' order by table_name,ordinal_position`)).rows;
 const policies=async c=>(await c.query("select * from pg_policies where schemaname='public' order by tablename,policyname")).rows;
 assert.deepEqual(await catalog(admin),await catalog(prior));
 assert.deepEqual(await policies(admin),await policies(prior));
 assert.equal((await prior.query('select id from records')).rows.length,1);
 console.log('Schémas et politiques concordants, fixture REC03 conservée');
 });
 const a=actor(11),other=actor(12),b=actor(21);
 const db=await connect('diavicin_app'),db2=await connect('diavicin_app');
 const role=await db.query('select current_user,rolsuper,rolbypassrls from pg_roles where rolname=current_user');
 assert.deepEqual(role.rows[0],{current_user:'diavicin_app',rolsuper:false,rolbypassrls:false});
 const tables=(await db.query(`select relname,relforcerowsecurity and row_security_active(oid) as guarded
   from pg_class where relnamespace='public'::regnamespace and relkind='r'`)).rows;
 assert(tables.length>=47&&tables.every(r=>r.guarded));
 console.log('PostgreSQL',version,migrations.length,'migrations',tables.length,'tables protégées');
 await proveLedger(admin,db);
 console.log('Journal enregistré, déséquilibre annulé, contrepassation exacte, balance et A/B vérifiés');
 await admin.query("insert into records(id,company_id,module,form,status) values($1,$2,'stock','Lots / unités','Validé')",[id(80),a.companyId]);
 const env={VERCEL_ENV:'preview',DIAVICIN_DB_PREVIEW_ENABLED:'1',DATABASE_URL:'fixture'};
 const reserve=(u,ref)=>withDb(env,c=>createRecord(c,u,{module:'crm',form:'Réservations',lotId:id(80),
   data:{'Référence':ref,'Libellé':'FICTIF'}}),{user:u,connect:()=>connect('diavicin_app')});
 const reservations=await Promise.all([reserve(a,'FICTIF-A'),reserve(other,'FICTIF-B')]);
 assert.deepEqual(reservations.map(x=>x.ok?'ok':x.error).sort(),['lot_deja_reserve','ok']);
 const counts=async c=>(await c.query(`select (select count(*)::int from record_lot_claims) claims,
   (select count(*)::int from audit_events) audit,(select count(*)::int from records where module='crm') records`)).rows[0];
 const one={claims:1,audit:1,records:1},zero={claims:0,audit:0,records:0};
 assert.deepEqual(await scoped(db,a,counts),one);
 assert.deepEqual(await scoped(db,b,counts),zero);
 assert.deepEqual(await counts(db),zero);
 await assert.rejects(scoped(db,a,async c=>{
   await c.query("insert into records(company_id,module,form) values($1,'crm','Prospects')",[a.companyId]);
   await c.query("insert into records(company_id,module,form) values($1,'crm','Prospects')",[b.companyId]);
 }),e=>e.code==='42501');
 assert.deepEqual(await counts(db),zero);
 assert.deepEqual(await scoped(db,a,counts),one);
 const replace=(client,codes)=>scoped(client,a,async c=>{await lockRecovery(c,a);return replaceRecoveryCodes(c,a,codes)});
 const sets=[recoveryCodes(),recoveryCodes()];
 await Promise.all([replace(db,sets[0]),replace(db2,sets[1])]);
 const unused=async c=>(await c.query('select count(*)::int n from auth_recovery_codes where revoked_at is null and consumed_at is null')).rows[0].n;
 assert.equal(await scoped(db,a,unused),8);assert.equal(await scoped(db,other,unused),0);
 const codes=recoveryCodes();await replace(db,codes);
 const iat=Date.now();
 const results=await Promise.all([db,db2].map((client,i)=>scoped(client,a,c=>recoverSession(c,a,{jti:id(501+i),iat,exp:iat+28800000},codes[0]))));
 assert.deepEqual(results.sort(),[false,true]);assert.equal(await scoped(db,a,unused),7);
 console.log('Réservation et récupération concurrentes, rollback, audit, sujet et absence de contexte vérifiés');
 // Posting par le parcours applicatif, distinct des écritures du banc SQL.
 await admin.query("insert into records(id,company_id,module,form,status,created_by,data,amount_ttc) values($1,$2,'finance','Encaissements','Validé',$3,$4,12.30)",[id(901),a.companyId,id(14),JSON.stringify({'Référence':'FICTIF-RESTORE'})]);
 await admin.query("insert into finance_periods values($1,'FICTIF-P','2027-01-01','2027-12-31','Ouverte')",[a.companyId]);
 await admin.query("insert into finance_accounts values($1,'FICTIF-D','Fictif',true,true),($1,'FICTIF-C','Fictif',true,true)",[a.companyId]);
 await admin.query("insert into finance_journals values($1,'FICTIF-J','Fictif',true)",[a.companyId]);
 const data={source:id(901),sourceVersion:1,period:'FICTIF-P',journal:'FICTIF-J',date:'2027-01-02',debit:'FICTIF-D',credit:'FICTIF-C',cents:1230};
 const p=(await scoped(db,a,c=>operation(c,a,'finance_post','propose',{data,version:0}))).record;
 await scoped(db2,other,c=>operation(c,other,'finance_post','approve',{code:p.code,version:p.version}));
 const posting=await scoped(db,a,async c=>(await c.query("select id from finance_postings where period_code='FICTIF-P'")).rows[0]);
 assert(posting);
 const lastKept=Date.now();
 await snapshot();
 const after=await connect();
 await after.query("insert into companies(id,name) values($1,'FICTIF-APRES')",[id(600)]);
 const incident=Date.now(),start=performance.now();
 await restore();
 const restored=await connect('diavicin_app');
 assert.deepEqual(await scoped(restored,a,counts),one);
 assert.deepEqual(await scoped(restored,b,counts),zero);
 assert.equal(await scoped(restored,a,unused),7);
 assert.equal((await scoped(restored,a,c=>c.query('select id from finance_postings'))).rows.length,3);
 assert.equal((await scoped(restored,a,c=>c.query("select id from finance_postings where period_code='FICTIF-P'"))).rows[0].id,posting.id);
 assert.deepEqual((await scoped(restored,a,c=>c.query("select sum(debit_cents)::text debit,sum(credit_cents)::text credit from finance_lines where posting_id=$1",[posting.id]))).rows[0],{debit:'1230',credit:'1230'});
 assert.equal((await scoped(restored,b,c=>c.query("select id from finance_postings where id=$1",[posting.id]))).rows.length,0);
 const control=await connect();
 assert.equal((await control.query('select id from companies where id=$1',[id(600)])).rows.length,0);
 console.log(JSON.stringify({localColdRestore:true,verifiedPostings:3,applicationPostingRestored:true,postSnapshotRowsLost:1,
   recoveryPointAgeMs:incident-lastKept,restoreAndCheckMs:Math.ceil(performance.now()-start)}));
});
