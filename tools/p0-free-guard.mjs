// Exploitation FREE: evaluate measured values, never assume unknown usage is zero.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
// Conservative published FREE ceilings (decimal bytes), current as of the recorded review.
export const limits=Object.freeze({
 neon_storage:[1e9,'bytes'],neon_org_storage:[20e9,'bytes'],neon_compute:[360000,'cu_seconds'],
 neon_egress:[5e9,'bytes'],neon_branches:[10,'count'],
 vercel_cpu:[14400,'cpu_seconds'],vercel_memory:[360,'gb_hours'],vercel_transfer:[100e9,'bytes'],
 vercel_origin_transfer:[10e9,'bytes'],vercel_cdn_requests:[1000000,'count'],vercel_invocations:[1000000,'count']
});
export function evaluateFree(snapshot={},now=Date.now()){
 const issues=[],warnings=[];
 if(snapshot.neonPlan!=='free'||snapshot.vercelPlan!=='hobby')issues.push('plan_non_free_ou_non_verifie');
 if(snapshot.nonCommercialConfirmed!==true)issues.push('usage_non_commercial_non_confirme');
 const date=Date.parse(snapshot.checkedAt);
 if(!Number.isFinite(date)||date>now||now-date>86400000)issues.push('releve_absent_ou_perime');
 for(const [name,[ceiling,unit]] of Object.entries(limits)){
  const m=snapshot.metrics?.[name];
  if(!m||!Number.isFinite(m.used)||!Number.isFinite(m.limit)||m.used<0||m.limit<=0){issues.push('inconnu:'+name);continue}
  if(m.unit!==unit||m.limit>ceiling||m.source!=='provider'||m.scope!==(name==='neon_org_storage'||name.startsWith('vercel_')?'account':'project')){issues.push('mesure_incompatible:'+name);continue}
  if(name!=='neon_branches'&&name!=='neon_storage'&&name!=='neon_org_storage'){
   const start=Date.parse(m.periodStart),end=Date.parse(m.periodEnd);
   if(!Number.isFinite(start)||!Number.isFinite(end)||start>date||date>=end||now>=end){issues.push('periode_invalide:'+name);continue}
  }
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
