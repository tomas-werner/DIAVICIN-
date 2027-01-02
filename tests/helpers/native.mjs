import {mkdtempSync,cpSync,rmSync,existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import pg from 'pg';
import {createServer} from 'node:net';
import {randomBytes,createHash} from 'node:crypto';
import {sealArchive,openArchive} from '../../tools/backup-envelope.mjs';

// Deux répertoires jetables, boucle locale uniquement, aucune URL ni connexion distante.
export async function cluster(task,{tls=false}={}){
  const bin=resolve(process.env.DIAVICIN_PG_BIN||execFileSync('pg_config',['--bindir'],{encoding:'utf8'}).trim());
  const host='127.0.0.1',password=randomBytes(32).toString('hex');
  const port=await new Promise((ok,fail)=>{
    const server=createServer().on('error',fail);
    server.listen(0,host,()=>{const p=server.address().port;server.close(()=>ok(p))});
  });
  const root=mkdtempSync(resolve('.diavicin-pg-'));
  const data=join(root,'source'),backup=join(root,'sauvegarde'),copy=join(root,'restauration');
  const run=(file,args)=>execFileSync(join(bin,file),args,{timeout:30000,
    env:{PATH:process.env.PATH,LC_ALL:'C',TZ:'UTC'}});
  const live=new Set(),clients=new Set();
  const archivePath=join(root,'fixture-backup.enc'),archiveKey=randomBytes(32);
  const cert=join(root,'fixture-cert.pem'),key=join(root,'fixture-key.pem');
  function start(dir){

    try{run('pg_ctl',['start','-D',dir,'-l',dir+'.log','-w','-o',"-p "+port+" -h 127.0.0.1 -c unix_socket_directories='' -c timezone=UTC"+(tls?" -c ssl=on -c ssl_cert_file="+cert+" -c ssl_key_file="+key:"")]);
    }catch(e){if(existsSync(dir+'.log'))throw Error(readFileSync(dir+'.log','utf8').slice(-700));throw e}
    live.add(dir);
  }
  async function stop(dir){
    for(const c of clients)await c.end();
    clients.clear();
    run('pg_ctl',['stop','-D',dir,'-m','fast','-w']);live.delete(dir);
  }
  const appPassword=randomBytes(32).toString('hex');
  let configured=false;
  async function connect(user='fixture_owner',database='postgres'){
    if(!['fixture_owner','diavicin_app'].includes(user))throw Error('rôle de recette inconnu');
    const app=user==='diavicin_app';
    if(app&&!configured){
      // Ce rôle existe uniquement dans le cluster jetable initialisé ici.
      const admin=await connect();
      try{
        await admin.query("alter role diavicin_app password '"+appPassword+"'");
        configured=true;
      }finally{await admin.end()}
    }
    const c=new pg.Client({host,port,database,user,password:app?appPassword:password,ssl:false,connectionTimeoutMillis:5000,statement_timeout:12000});
    await c.connect();clients.add(c);
    if(app){
      const {rows:[r]}=await c.query("select session_user as login,current_user as effective,rolsuper,rolbypassrls from pg_roles where rolname=current_user");
      if(r.login!==user||r.effective!==user||r.rolsuper||r.rolbypassrls)throw Error('identité applicative invalide');
    }
    c.once('end',()=>clients.delete(c));return c;
  }
  try{
    const pw=join(root,'init');
    writeFileSync(pw,password+'\n',{mode:0o600});
    run('initdb',['-D',data,'-U','fixture_owner','--auth-local=reject','--auth-host=scram-sha-256','--pwfile='+pw,'--no-locale','--encoding=UTF8']);
    rmSync(pw);
    if(tls)execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1','-keyout',key,'-out',cert],{stdio:'ignore',timeout:10000});
    start(data);
    return await task({connect,...(tls?{async tlsFixture(){
      const c=await connect('diavicin_app');await c.end();
      const url=new URL('postgresql://127.0.0.1/postgres');url.username='diavicin_app';url.password=appPassword;url.port=String(port);
      return {url:url.toString(),cert,key};
    }}:{}),async snapshotEncrypted(){
      await stop(data);
      const raw=execFileSync('tar',['-czf','-','-C',data,'.'],{maxBuffer:256*1024*1024,timeout:30000});
      const envelope=sealArchive(raw,archiveKey);raw.fill(0);writeFileSync(archivePath,envelope,{mode:0o600});
      start(data);
      return {bytes:envelope.length,sha256:createHash('sha256').update(envelope).digest('hex')};
    },async restoreEncrypted({tamper=false}={}){
      const envelope=readFileSync(archivePath);
      if(tamper)envelope[envelope.length-1]^=1;
      const raw=openArchive(envelope,archiveKey); // authenticate completely before stopping cluster or extracting
      try{
        await stop(data);mkdirSync(copy);
        execFileSync('tar',['-xzf','-','-C',copy],{input:raw,timeout:30000,stdio:['pipe','ignore','ignore']});
        start(copy);
      }finally{raw.fill(0)}
    },async snapshot(){
      await stop(data);cpSync(data,backup,{recursive:true});start(data);
    },async restore(){
      await stop(data);cpSync(backup,copy,{recursive:true});start(copy);
    }});
  }finally{
    archiveKey.fill(0);
    for(const dir of live)await stop(dir);
    if(![data,copy].some(dir=>existsSync(join(dir,'postmaster.pid'))))rmSync(root,{recursive:true,force:true});
  }
}
