// Exécution locale sur un cluster PGlite synthétique, clé éphémère jamais journalisée.
import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
export async function encryptedFixtureRestore(){
 const start=Date.now(),source=new PGlite();let restored;
 const key=randomBytes(32),iv=randomBytes(12);
 try{
  await source.exec("create table fixture(id int primary key, label text);insert into fixture values(1,'FICTIF-A'),(2,'FICTIF-B')");
  const dump=Buffer.from(await (await source.dumpDataDir('gzip')).arrayBuffer());
  const cipher=createCipheriv('aes-256-gcm',key,iv),encrypted=Buffer.concat([cipher.update(dump),cipher.final()]),tag=cipher.getAuthTag();
  const decipher=createDecipheriv('aes-256-gcm',key,iv);decipher.setAuthTag(tag);const decrypted=Buffer.concat([decipher.update(encrypted),decipher.final()]);
  restored=new PGlite({loadDataDir:new Blob([decrypted])});
  const result=await restored.query('select id,label from fixture order by id');
  return {method:'pglite_encrypted_fixture',restore_verified:JSON.stringify(result.rows)===JSON.stringify([{id:1,label:'FICTIF-A'},{id:2,label:'FICTIF-B'}]),record_count:result.rows.length,duration_ms:Date.now()-start};
 }finally{key.fill(0);await restored?.close();await source.close();}
}
