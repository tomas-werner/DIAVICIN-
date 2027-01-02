import assert from 'node:assert/strict';
import {cluster} from '../tests/helpers/native.mjs';
import {migrate,seed,actor,id,scoped} from '../tests/helpers/preview.mjs';
import {proveLedger} from '../tests/helpers/ledger.mjs';
import {createRecord} from '../api/_lib/record-store.js';
import {createHash} from 'node:crypto';

await cluster(async({connect,snapshotEncrypted,restoreEncrypted})=>{
 const owner=await connect();await migrate(sql=>owner.query(sql));await seed(owner);
 const app=await connect('diavicin_app'),a=actor(11),b=actor(21);
 await proveLedger(owner,app);
 const result=await scoped(app,a,c=>createRecord(c,a,{module:'crm',form:'Prospects',data:{'Référence':'FICTIF-P0-BACKUP','Libellé':'Fictif'}}));
 const rid=result.record.id;
 const fingerprint=async c=>{
  const list=(await c.query("select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' order by relname")).rows;
  const tables=[];
  for(const {relname:t} of list){
   assert(/^[a-z_0-9]+$/.test(t));
   const {rows:[r]}=await c.query("select count(*)::int n,encode(sha256(convert_to(coalesce(string_agg(to_jsonb(t)::text,E'\\n' order by to_jsonb(t)::text),''),'UTF8')),'hex') digest from public."+t+" t");
   tables.push({table:t,...r});
  }
  return tables;
 };
 const before=await fingerprint(owner);assert.equal(before.length,55);
 const kept=performance.now(),archive=await snapshotEncrypted();
 const after=await connect();
 await after.query("insert into public.companies(id,name) values($1,'FICTIF-APRES')",[id(999)]);
 const incident=performance.now();
 await assert.rejects(restoreEncrypted({tamper:true})); // source stays available until authenticated archive
 const start=performance.now();
 await restoreEncrypted();
 const restored=await connect(),restoredApp=await connect('diavicin_app');
 const afterRows=await fingerprint(restored);assert.deepEqual(afterRows,before);
 assert.equal((await restored.query('select id from companies where id=$1',[id(999)])).rows.length,0);
 assert.equal((await scoped(restoredApp,a,c=>c.query('select count(*)::int n from records where id=$1',[rid]))).rows[0].n,1);
 assert.equal((await scoped(restoredApp,b,c=>c.query('select count(*)::int n from records where id=$1',[rid]))).rows[0].n,0);
 assert.equal((await scoped(restoredApp,a,c=>c.query('select count(*)::int n from finance_postings'))).rows[0].n,2);
 assert.equal((await restored.query("select count(*)::int n from pg_class where relnamespace='public'::regnamespace and relkind='r' and relforcerowsecurity")).rows[0].n,55);
 console.log(JSON.stringify({archiveBytes:archive.bytes,archiveSha256:archive.sha256,tables:before.length,rows:before.reduce((n,r)=>n+r.n,0),manifestSha256:createHash('sha256').update(JSON.stringify(before)).digest('hex'),authenticated:true,tamperRejected:true,postSnapshotLost:1,localRpoMs:Math.ceil(incident-kept),localRtoMs:Math.ceil(performance.now()-start),scopeAB:true,fullLocalCluster:true,offsiteDurable:false}));
});
