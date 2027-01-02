import {validUuid} from '../auth.js';
import {check,lock} from './decisions.js';
const graph={
  tenants:{draft:['active'],active:['disabled']},
  subscriptions:{draft:['active'],active:['suspended','cancelled'],suspended:['active','cancelled']},
  support:{draft:['open'],open:['resolved'],resolved:['closed']}
};
export const hasCycle=view=>Object.hasOwn(graph,view);
const available=(r,u,view)=>r.author_id&&r.author_id!==u.userId?(graph[view][r.state]??[]):[];
export async function simulationRows(c,u,view,columns,target=null){
  check(hasCycle(view),'cycle_inconnu');
  const {rows}=await c.query(`select s.*,e.phase,e.version from
    (select `+columns+`,author_id from public.saas_test_`+view+`
      where company_id=$1 and ($2::uuid is null or id=$2)) s
    left join lateral (select phase,version from public.saas_cycles
      where company_id=$1 and kind=$3 and object_id=s.id order by version desc limit 1) e on true
    order by s.id limit 50`,[u.companyId,target,view]);
  const result=rows.map(({author_id,phase,version,...r})=>{
    const state=phase??r.state;
    return {...r,state,version:version??0,actions:available({author_id,state},u,view)};
  });
  if(view==='subscriptions'&&result.length){
    const {rows:quotas}=await c.query("select s.id,p.seat_limit,coalesce(max(m.declared_value),0)::text used from public.saas_test_subscriptions s join public.saas_test_plans p on p.company_id=s.company_id and p.id=s.plan_id left join public.saas_test_consumption m on m.company_id=s.company_id and m.tenant_id=s.tenant_id and m.metric='seats' where s.company_id=$1 and s.id=any($2::uuid[]) group by s.id,p.seat_limit",[u.companyId,result.map(r=>r.id)]);
    for(const row of result){
      const q=quotas.find(q=>q.id===row.id);check(q,'quota_non_prouve',503);
      const used=Number(q.used),limit=q.seat_limit;
      row.quota={limit,used,remaining:Math.max(0,limit-used),exceeded:used>limit};
      if(row.quota.exceeded)row.actions=row.actions.filter(a=>a!=='active');
    }
  }
  return result;
}
export async function advance(c,u,view,columns,input){
  const {id,version,next}=input;
  check(hasCycle(view)&&validUuid(id)&&Number.isSafeInteger(version)&&typeof next==='string'
   &&Object.keys(input).every(k=>['id','action','version','next'].includes(k)),'cycle_invalide');
  await lock(c,u.companyId,'saas');
  const [r]=await simulationRows(c,u,view,columns,id);
  check(r&&r.version===version,'version_obsolete',409);
  if(view==='subscriptions'&&next==='active'&&r.quota?.exceeded)check(false,'places_depassees',409);
  check(r.actions.includes(next),'transition_saas_refusee',403);
  if(view==='subscriptions'&&next==='active'){
    const [tenant]=await simulationRows(c,u,'tenants','id,state',r.tenant_id);
    check(tenant?.state==='active','tenant_inactif',409);
    const plan=(await c.query(`select p.seat_limit,p.price_cents,coalesce(max(m.declared_value),0) used
      from public.saas_test_plans p left join public.saas_test_consumption m
      on m.company_id=p.company_id and m.tenant_id=$3 and m.metric='seats'
      where p.company_id=$1 and p.id=$2 group by p.seat_limit,p.price_cents`,[u.companyId,r.plan_id,r.tenant_id])).rows[0];
    check(plan&&plan.price_cents===0&&Number(plan.used)<=plan.seat_limit,'places_depassees',409);
  }
  if(view==='tenants'||(view==='subscriptions'&&next==='active')){
    const busy=await c.query(`select 1 from public.saas_test_subscriptions s
     where company_id=$1 and tenant_id=$2 and (select phase from public.saas_cycles
      where company_id=$1 and kind='subscriptions' and object_id=s.id order by version desc limit 1)='active' limit 1`,
      [u.companyId,view==='tenants'?id:r.tenant_id]);
    check(!busy.rows.length,'abonnement_actif',409);
  }
  const result=await c.query(`insert into public.saas_cycles(company_id,kind,object_id,version,phase,actor_id)
    values($1,$2,$3,$4,$5,$6) returning object_id,version,phase`,[u.companyId,view,id,version+1,next,u.userId]);
  return {record:result.rows[0],simulation:true,billed:false,provisioned:false};
}
