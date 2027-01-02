import assert from 'node:assert/strict';
import {fixture,actor} from './helpers/preview.mjs';
await fixture(async(db,as)=>{
 const r=(await db.query("select rolname,rolcanlogin,rolsuper,rolbypassrls,pg_has_role('diavicin_app',oid,'SET') app_set from pg_roles where rolname like 'diavicin_%executor' order by rolname")).rows;
 assert.equal(r.length,4);assert(r.every(x=>!x.rolcanlogin&&!x.rolsuper&&!x.rolbypassrls&&!x.app_set));
 const f=(await db.query("select p.proname,r.rolname,p.prosecdef from pg_proc p join pg_roles r on r.oid=p.proowner where p.proname in ('execute_finance_review','execute_portal_link','execute_hr_grant','execute_ged_intake') order by p.proname")).rows;
 assert.equal(f.length,4);assert(f.every(x=>x.prosecdef&&x.rolname.endsWith('_executor')));
 const guards=await as(actor(11),c=>c.query("select count(*)::int total,count(*) filter(where relforcerowsecurity and row_security_active(oid))::int guarded from pg_class where relnamespace='public'::regnamespace and relkind='r'"));
 assert.deepEqual(guards.rows[0],{total:55,guarded:55});
});
console.log('DATA01 — rôles de fonctions isolés et 55 tables protégées');
