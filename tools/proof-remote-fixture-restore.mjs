import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {cluster} from '../tests/helpers/native.mjs';
import {migrate,scoped} from '../tests/helpers/preview.mjs';
const input=process.argv[2];
if(!input)throw Error('Archive synthétique hors dépôt requise');
const bytes=readFileSync(input);assert(bytes.length<100000);
const a=JSON.parse(bytes);
const tables=['companies','app_users','memberships','records','finance_periods','finance_accounts','finance_journals','finance_proposals','finance_postings','finance_lines','business_events'];
assert.deepEqual(Object.keys(a).sort(),tables.slice().sort());assert(tables.every(t=>Array.isArray(a[t])));
assert.equal(a.companies.length,2);assert.equal(a.app_users.length,4);
assert(a.companies.every(r=>r.name.startsWith('FICTIF-'))&&a.app_users.every(r=>r.email.endsWith('@example.invalid')&&r.display_name==='FICTIF'));
const ids=new Set(a.companies.map(r=>r.id));
for(const t of tables.slice(2))assert(a[t].every(r=>ids.has(r.company_id)));
assert(a.records.every(r=>r.data['Référence'].startsWith('FICTIF-')));
assert(a.finance_accounts.every(r=>r.code.startsWith('FICTIF-'))&&a.finance_journals.every(r=>r.code.startsWith('FICTIF-')));
assert.equal(a.finance_postings.length,2);assert.equal(a.finance_lines.length,4);
assert.equal(a.business_events.length,6);
const companyId=a.finance_periods[0].company_id,other=a.companies.find(r=>r.id!==companyId).id;
const userId=a.memberships.find(r=>r.company_id===companyId&&r.role==='admin').user_id,otherId=a.memberships.find(r=>r.company_id===other).user_id;
const start=performance.now();
await cluster(async({connect})=>{
 const owner=await connect();await migrate(sql=>owner.query(sql));
 await owner.query('begin');
 try{
  await owner.query("select set_config('app.company_id',$1,true),set_config('app.user_id',$2,true)",[companyId,userId]);
  // Réinstallation d'un sous-ensemble de sauvegarde dans un cluster vierge, pas une modification de la source.
  // Les décisions importées ne doivent pas déclencher une seconde comptabilisation.
  await owner.query('alter table public.business_events disable trigger execute_finance_review');
  for(const t of tables){
   let rows=a[t];
   if(t==='finance_periods')rows=rows.map(r=>({...r,status:'Ouverte'}));
   if(t==='finance_postings')rows=rows.slice().sort((x,y)=>Number(Boolean(x.reversal_of))-Number(Boolean(y.reversal_of)));
   if(t==='business_events')rows=rows.slice().sort((x,y)=>x.version-y.version);
   for(const r of rows)await owner.query('insert into public.'+t+' select * from jsonb_populate_record(null::public.'+t+',$1::jsonb)',[JSON.stringify(r)]);
  }
  await owner.query('set constraints all immediate');
  for(const r of a.finance_periods)await owner.query('update public.finance_periods set status=$1 where company_id=$2 and code=$3',[r.status,r.company_id,r.code]);
  await owner.query('alter table public.business_events enable trigger execute_finance_review');
  await owner.query('commit');
 }catch(e){await owner.query('rollback');throw e}
 for(const t of tables){
  const rows=(await owner.query('select coalesce(jsonb_agg(to_jsonb(t) order by to_jsonb(t)::text),\'[]\'::jsonb) a from public.'+t+' t')).rows[0].a;
  const canon=rows=>rows.map(r=>JSON.stringify(Object.fromEntries(Object.entries(r).sort()))).sort();
  assert.deepEqual(canon(rows),canon(a[t]),t);
 }
 const app=await connect('diavicin_app');
 assert.equal((await scoped(app,{companyId,userId},c=>c.query('select count(*)::int n from finance_postings'))).rows[0].n,2);
 assert.equal((await scoped(app,{companyId:other,userId:otherId},c=>c.query('select count(*)::int n from finance_postings'))).rows[0].n,0);
 assert.equal((await app.query('select count(*)::int n from finance_postings')).rows[0].n,0);
 console.log(JSON.stringify({archiveSHA256:createHash('sha256').update(bytes).digest('hex'),tables:tables.length,postings:2,restoredExactRows:true,scopeAB:true,restoreAndCheckMs:Math.ceil(performance.now()-start),fullDatabaseBackup:false}));
});
