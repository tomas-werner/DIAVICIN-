import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import {withDb,buildInsertRecord,DbError} from '../api/_lib/db.js';
import {createRecord,transitionRecord,listRecords,needsLotClaim} from '../api/_lib/record-store.js';
import {RECORD_FORMS} from '../api/_lib/record-catalog.js';
import {chainEntry,verifyChain} from '../api/_lib/audit-chain.js';
const user={companyId:crypto.randomUUID(),userId:crypto.randomUUID(),email:'editor@example.invalid',role:'editor',product:'business'};
const lotId=crypto.randomUUID(),id=crypto.randomUUID();
const c={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../public/catalog.js',import.meta.url),'utf8'),c);
assert.equal(JSON.stringify(RECORD_FORMS),JSON.stringify(Object.fromEntries(c.window.DIAVICIN_CATALOG.modules.map(({id,forms})=>[id,forms]))));
assert(needsLotClaim('stock','Options & réservations')&&needsLotClaim('crm','Réservations')&&needsLotClaim('ventes','VEFA & jalons')&&needsLotClaim('actes','Actes de vente'));
assert.match(buildInsertRecord({}).text,/on conflict\(company_id,idempotency_key\)/);
const preview={DATABASE_URL:'fixture-not-a-connection',VERCEL_ENV:'preview',DIAVICIN_DB_PREVIEW_ENABLED:'1'};
let connects=0;
function fake({role='diavicin_app',member=true,forced=8,claim=true,failAudit=false,record=null,privileged=false,replication=false,unsafe=false}={}){
 const calls=[];return {calls,connect:async()=>{connects++;return {end:async()=>calls.push(['end']),query:async(sql,params)=>{calls.push([sql,params]);const rows=
 sql.includes('rolbypassrls')?[{name:role,rolsuper:false,rolbypassrls:false,rolcreaterole:false,rolcreatedb:false,rolreplication:replication,privileged_membership:privileged}]:
 sql.includes('relforcerowsecurity')?[{n:forced}]:sql.includes('has_any_column_privilege')?[{unsafe}]:sql.includes('join public.app_users')?(member?[{role:user.role}]:[]):
 sql.startsWith('insert into public.records')?[{id,status:'Brouillon',row_version:1}]:
 sql.includes("form='Lots / unités'")?[{id:lotId}]:
 sql.startsWith('insert into public.record_lot_claims')?(claim?[{lot_id:lotId}]:[]):
 sql.includes('select id,module,form,status,created_by')?(record?[record]:[]):
 sql.startsWith('update public.records')?[{id,status:'Validé',row_version:2}]:
 [];if(failAudit&&sql.startsWith('insert into public.audit_events'))throw new Error('test');return{rows};}}}};
}
const fixture={module:'ventes',form:'Contrats de réservation',lotId,data:{Référence:'R-TEST',Libellé:'Fictif','Montant HT':'100','TVA %':'20','Statut':'Validé',_createdBy:'spoof'}};
assert.equal((await withDb({},()=>{}, {user,connect:fake().connect})).error,'base_non_configuree');
assert.equal((await withDb({...preview,VERCEL_ENV:'production'},()=>{}, {user,connect:fake().connect})).error,'base_preview_non_autorisee');
assert.equal((await withDb(preview,()=>{}, {user:{...user,companyId:null},connect:fake().connect})).status,403);
assert.equal(connects,0);
for(const [setup,error] of [[{role:'postgres'},'role_base_non_autorise'],[{forced:7},'rls_non_configuree'],[{privileged:true},'role_base_non_autorise'],[{replication:true},'role_base_non_autorise'],[{unsafe:true},'droits_base_excessifs'],[{member:false},'adhesion_tenant_refusee']]){
 const f=fake(setup),r=await withDb(preview,()=>{assert.fail('callback interdit')},{user,connect:f.connect});assert.equal(r.error,error);assert(f.calls.some(([s])=>s==='rollback'));assert(!f.calls.some(([s])=>s==='commit'));
}
let f=fake(),r=await withDb(preview,client=>createRecord(client,user,fixture),{user,connect:f.connect});
assert(r.ok);assert(f.calls.some(([s])=>s==='commit'));assert(f.calls.some(([s])=>s.includes('set_config')));assert(f.calls.some(([s])=>s.includes('pg_advisory_xact_lock')));
let insertion=f.calls.find(([s])=>s.startsWith('insert into public.records'));assert.equal(insertion[1][0],user.companyId);assert.equal(insertion[1][7],user.userId);assert.equal(JSON.parse(insertion[1][3]).Statut,undefined);assert.equal(JSON.parse(insertion[1][3])['Montant TTC'],'120.00');assert(!insertion[0].includes('R-TEST'));
assert(f.calls.findIndex(([s])=>s.startsWith('insert into public.audit_events'))<f.calls.findIndex(([s])=>s==='commit'));
f=fake({claim:false});r=await withDb(preview,client=>createRecord(client,user,fixture),{user,connect:f.connect});assert.equal(r.error,'lot_deja_reserve');assert.equal(r.status,409);assert(f.calls.some(([s])=>s==='rollback'));assert(!f.calls.some(([s])=>s==='commit'));
f=fake({failAudit:true});r=await withDb(preview,client=>createRecord(client,user,fixture),{user,connect:f.connect});assert(!r.ok);assert(f.calls.some(([s])=>s==='rollback'));
f=fake();r=await withDb(preview,client=>createRecord(client,user,{...fixture,lotId:undefined}),{user,connect:f.connect});assert.equal(r.error,'lot_canonique_requis');
f=fake();r=await withDb(preview,client=>createRecord(client,user,{...fixture,data:{...fixture.data,'Montant TTC':'999'}}),{user,connect:f.connect});assert.equal(r.error,'ttc_incoherent');
f=fake();r=await withDb(preview,client=>createRecord(client,user,{module:'compta',form:'Écritures',data:fixture.data}),{user,connect:f.connect});assert.equal(r.error,'formulaire_inconnu');
const reviewer={...user,role:'reviewer'};
f=fake({record:{id,module:'ventes',form:'Contrats de réservation',status:'En attente validation',created_by:user.userId,row_version:1}});
r=await withDb(preview,client=>transitionRecord(client,reviewer,{id,version:1,transition:'approve',record:{createdBy:'spoof'}}),{user:reviewer,connect:f.connect});assert.equal(r.error,'separation_des_taches');
f=fake({record:{id,module:'ventes',form:'Contrats de réservation',status:'En attente validation',created_by:crypto.randomUUID(),row_version:2}});
r=await withDb(preview,client=>transitionRecord(client,reviewer,{id,version:1,transition:'approve'}),{user:reviewer,connect:f.connect});assert.equal(r.error,'version_obsolete');
f=fake({record:{id,module:'ventes',form:'Contrats de réservation',status:'En attente validation',created_by:crypto.randomUUID(),row_version:1}});
r=await withDb(preview,client=>transitionRecord(client,reviewer,{id,version:1,transition:'approve'}),{user:reviewer,connect:f.connect});assert(r.ok);assert.equal(r.result.record.status,'Validé');
f=fake();r=await withDb(preview,client=>listRecords(client,user,{}),{user,connect:f.connect});assert(r.ok);assert(f.calls.some(([s,p])=>s.includes('not (module=any')&&p[6].includes('paie')));
const first=chainEntry(null,{tenantId:user.companyId,actor:user.userId,action:'create',at:'2026-01-01',detail:'test'});
assert(!verifyChain([{...first,seq:7}]).ok);assert(!chainEntry({...first,seq:Number.MAX_SAFE_INTEGER},first).ok);assert(!verifyChain([first],{seq:2,hash:first.hash}).ok);
assert(!chainEntry(first,{tenantId:crypto.randomUUID(),actor:user.userId,action:'approve',at:'2026-01-01'}).ok);
const sql=fs.readFileSync(new URL('../db/erp01b-preview.sql',import.meta.url),'utf8');
assert.match(sql,/primary key\(company_id,lot_id\)/);assert.match(sql,/foreign key\(lot_id,company_id\)/);
assert.match(sql,/grant select,insert on public.audit_events/);assert.doesNotMatch(sql,/grant[^;]+(?:update|delete)[^;]+audit_events/i);
console.log('ERP-01B transactions simulées, SQL préparé, isolation et audit OK');
