// Exploitation FREE: evaluate measured values, never assume unknown usage is zero.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const required=['neon_storage','neon_compute','neon_egress','neon_branches','vercel_cpu','vercel_memory','vercel_transfer','vercel_invocations'];
export function evaluateFree(snapshot={},now=Date.now()){
 const issues=[],warnings=[];
 if(snapshot.neonPlan!=='free'||snapshot.vercelPlan!=='hobby')issues.push('plan_non_free_ou_non_verifie');
 if(snapshot.nonCommercialConfirmed!==true)issues.push('usage_non_commercial_non_confirme');
 const date=Date.parse(snapshot.checkedAt);
 if(!Number.isFinite(date)||date>now||now-date>86400000)issues.push('releve_absent_ou_perime');
 for(const name of required){
  const m=snapshot.metrics?.[name];
  if(!m||!Number.isFinite(m.used)||!Number.isFinite(m.limit)||m.used<0||m.limit<=0){issues.push('inconnu:'+name);continue}
  if(m.used>=m.limit)issues.push('quota_atteint:'+name);
  else if(m.used/m.limit>=0.8)warnings.push('alerte_80pc:'+name);
 }
 return {eligibleForReview:issues.length===0&&!warnings.length,issues,warnings,productionAuthorized:false,paymentAuthorized:false};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 if(!process.argv[2])throw Error('relevé de quotas expurgé requis');
 const result=evaluateFree(JSON.parse(readFileSync(process.argv[2],'utf8')));
 console.log(JSON.stringify(result,null,2));if(!result.eligibleForReview)process.exitCode=2;
}
