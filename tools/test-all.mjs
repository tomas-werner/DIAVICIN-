// Exécute chaque commande du script npm test, sans filtrage, cinq workers au maximum.
import {readFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
const jobs=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).scripts.test.split(' && ');
const results=[];let cursor=0;
async function worker(){
 while(cursor<jobs.length){
  const i=cursor++,args=jobs[i].split(' ');
  if(args.shift()!=='node'||args.some(x=>!/^[a-zA-Z0-9_.\/-]+$/.test(x)))throw Error('Commande de test non reconnue');
  const out=await new Promise((resolve,reject)=>{
   const child=spawn(process.execPath,args,{stdio:['ignore','pipe','pipe']});
   let output='';for(const stream of [child.stdout,child.stderr])stream.on('data',b=>output+=b.toString());
   child.on('error',reject);child.on('close',code=>resolve({code,output}));
  });
  results[i]=out;if(out.code!==0)console.error('FAILED',jobs[i],out.output.slice(-2000));
 }
}
await Promise.all(Array.from({length:5},()=>worker()));
const failed=results.flatMap((r,i)=>r.code===0?[]:[jobs[i]]);
console.log(JSON.stringify({total:jobs.length,passed:jobs.length-failed.length,failed}));process.exitCode=failed.length?1:0;
