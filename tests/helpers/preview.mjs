import {PGlite} from '@electric-sql/pglite';
import {pgcrypto} from '@electric-sql/pglite/contrib/pgcrypto';
import {readFileSync} from 'node:fs';
import {tenantContextSql} from '../../api/_lib/db.js';

export const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
export const actor=(n,role='admin',product='business')=>({
  companyId:id(Math.floor(n/10)),userId:id(n),email:'fixture'+n+'@example.invalid',role,product,mfa:true
});
const read=f=>readFileSync(new URL('../../db/'+f,import.meta.url),'utf8');
export const migrations=JSON.parse(read('migrations.json'));
export async function migrate(exec){
  for(const file of migrations)await exec(read(file+'.sql'));
}
export async function seed(c){
  for(const n of [1,2]){
    await c.query("insert into companies(id,name) values($1,'FICTIF')",[id(n)]);
    for(const offset of [1,2,3,4]){
      const u=actor(n*10+offset,['','admin','admin','reviewer','editor'][offset]);
      await c.query("insert into app_users(id,email,display_name,role) values($1,$2,'FICTIF',$3)",[u.userId,u.email,u.role]);
      await c.query("insert into memberships values($1,$2,$3)",[u.companyId,u.userId,u.role]);
    }
  }
}
export async function scoped(c,u,fn){
  await c.query('begin');
  try{
    await c.query('set local role diavicin_app');
    await c.query(tenantContextSql,[u.companyId,u.userId]);
    const result=await fn(c);
    await c.query('commit');
    return result;
  }catch(e){await c.query('rollback');throw e}
}
export async function fixture(fn){
  if(process.argv.includes('--postgres')){
    const {cluster}=await import('./native.mjs');
    return cluster(async({connect})=>{
      const admin=await connect();
      await migrate(sql=>admin.query(sql));
      await seed(admin);
      const login=()=>connect('diavicin_app');
      const client=await login();
      return fn(admin,(u,task)=>scoped(client,u,task),login);
    });
  }
  const db=new PGlite({extensions:{pgcrypto}});
  try{
    await migrate(sql=>db.exec(sql));
    await seed(db);
    await fn(db,(u,task)=>scoped(db,u,task));
  }finally{await db.close()}
}
