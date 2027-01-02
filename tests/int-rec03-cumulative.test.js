import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync,readdirSync} from 'node:fs';
const migrations=JSON.parse(readFileSync(new URL('../db/migrations.json',import.meta.url)));
assert.deepEqual(migrations.map(x=>x+'.sql').sort(),readdirSync(new URL('../db/',import.meta.url)).filter(x=>x.endsWith('.sql')).sort());
const db=new PGlite({extensions:{pgcrypto}});
try{
 for(const file of migrations)await db.exec(readFileSync(new URL('../db/'+file+'.sql',import.meta.url),'utf8'));
 const {rows}=await db.query("select relname,relrowsecurity,relforcerowsecurity from pg_class join pg_namespace n on n.oid=relnamespace where n.nspname='public' and relkind='r' order by relname");
 const guarded=rows.filter(r=>r.relrowsecurity&&r.relforcerowsecurity);
 assert.equal(guarded.length,rows.length,rows.filter(r=>!guarded.includes(r)).map(r=>r.relname).join(','));
 assert(guarded.length>=47);
 const role=(await db.query("select rolsuper,rolbypassrls from pg_roles where rolname='diavicin_app'")).rows[0];
 assert.deepEqual(role,{rolsuper:false,rolbypassrls:false});
 console.log(`INT-REC03 : ${migrations.length} migrations cumulées, ${guarded.length} tables FORCE RLS, rôle applicatif restreint (PGlite local)`);
}finally{await db.close()}
