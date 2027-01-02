import {mkdtempSync,cpSync,rmSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import pg from 'pg';
import {createServer} from 'node:net';
import {randomBytes} from 'node:crypto';

// Deux répertoires jetables, boucle locale uniquement, aucune URL ni connexion distante.
export async function cluster(task){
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
  function start(dir){

    try{run('pg_ctl',['start','-D',dir,'-l',dir+'.log','-w','-o',"-p "+port+" -h 127.0.0.1 -c unix_socket_directories='' -c timezone=UTC"]);
    }catch(e){if(existsSync(dir+'.log'))throw Error(readFileSync(dir+'.log','utf8').slice(-700));throw e}
    live.add(dir);
  }
  async function stop(dir){
    for(const c of clients)await c.end();
    clients.clear();
    run('pg_ctl',['stop','-D',dir,'-m','fast','-w']);live.delete(dir);
  }
  async function connect(user='fixture_owner',database='postgres'){
    const c=new pg.Client({host,port,database,user:'fixture_owner',password,ssl:false,connectionTimeoutMillis:5000,statement_timeout:12000});
    await c.connect();clients.add(c);
    if(user==='diavicin_app')await c.query('set role diavicin_app');
    c.once('end',()=>clients.delete(c));return c;
  }
  try{
    const pw=join(root,'init');
    writeFileSync(pw,password+'\n',{mode:0o600});
    run('initdb',['-D',data,'-U','fixture_owner','--auth-local=reject','--auth-host=scram-sha-256','--pwfile='+pw,'--no-locale','--encoding=UTF8']);
    rmSync(pw);
    start(data);
    return await task({connect,async snapshot(){
      await stop(data);cpSync(data,backup,{recursive:true});start(data);
    },async restore(){
      await stop(data);cpSync(backup,copy,{recursive:true});start(copy);
    }});
  }finally{
    for(const dir of live)await stop(dir);
    if(![data,copy].some(dir=>existsSync(join(dir,'postmaster.pid'))))rmSync(root,{recursive:true,force:true});
  }
}
