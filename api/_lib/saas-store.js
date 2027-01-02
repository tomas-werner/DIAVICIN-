import {advance,simulationRows,hasCycle} from './modules/saas.js';
import {lock} from './modules/decisions.js';
import {randomUUID} from 'node:crypto';
import {validUuid,can} from './auth.js';
import {DbError} from './db.js';
const defs={
 tenants:{fields:{code:'code',state:['draft','disabled']}},
 plans:{fields:{code:'code',seat_limit:'seats'},fixed:{price_cents:0}},
 subscriptions:{fields:{tenant_id:'uuid',plan_id:'uuid'},fixed:{state:'draft'}},
 support:{fields:{tenant_id:'uuid',category:['access','usage','technical']},fixed:{state:'draft'}},
 consumption:{fields:{tenant_id:'uuid',period:'period',metric:['seats','records','storage_bytes'],declared_value:'metric'}},
 supervision:{fields:{tenant_id:'uuid',component:['api','database','documents'],test_state:['not_tested','simulated_ok','simulated_error']}}
};
const deny=(error,status=422)=>{throw new DbError(error,status)};
export function saasData(view,data){
 const def=Object.hasOwn(defs,view)?defs[view]:null;
 if(!def||!data||typeof data!=='object'||Array.isArray(data)||Object.keys(def.fields).sort().join('|')!==Object.keys(data).sort().join('|'))deny('champs_saas_invalides');
 for(const [k,t] of Object.entries(def.fields)){const v=data[k];
  if(!(Array.isArray(t)?t.includes(v):t==='uuid'?validUuid(v):t==='code'?typeof v==='string'&&/^FICTIF-[A-Z0-9-]{1,30}$/.test(v):t==='period'?typeof v==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v):Number.isSafeInteger(v)&&v>=(t==='seats'?1:0)&&v<=(t==='seats'?100:1000000000)))deny('valeur_saas_invalide');
 }
 return {...data,...def.fixed};
}
export async function saasStore(c,u,view,action,input={}){
 if(u?.product!=='saas'||u.role!=='admin'||!validUuid(u.companyId)||!validUuid(u.userId)||!can(u.role,action==='list'?'read':'create'))deny('saas_refuse',403);
 if(!Object.hasOwn(defs,view)||!['list','create','advance'].includes(action))deny('vue_saas_invalide');
 const table='saas_test_'+view,def=defs[view],fields=[...Object.keys(def.fields),...Object.keys(def.fixed??{})];
 const proof=await c.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[Object.keys(defs).map(k=>'saas_test_'+k).concat('saas_cycles')]);if(proof.rows[0]?.n!==7)deny('rls_saas_non_prouvee',503);
 const rights=await c.query("select bool_or(has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER,UPDATE') or has_any_column_privilege('public.'||t,'UPDATE,INSERT WITH GRANT OPTION,SELECT WITH GRANT OPTION')) as unsafe from unnest($1::text[]) t",[Object.keys(defs).map(k=>'saas_test_'+k).concat('saas_cycles')]);if(rights.rows[0]?.unsafe!==false)deny('droits_saas_excessifs',503);
 const columns=['id',...fields].join(',');
 if(action==='advance')return advance(c,u,view,columns,input);
 if(action==='list'&&hasCycle(view))return {rows:await simulationRows(c,u,view,columns),simulation:true};
 if(view==='consumption'&&action==='create')await lock(c,u.companyId,'saas');
 if(action==='list'){const r=await c.query(`select ${columns} from public.${table} where company_id=$1 order by id limit 50`,[u.companyId]);return {rows:r.rows,simulation:true};}
 const data=saasData(view,input.data),params=[u.companyId,randomUUID(),...fields.map(k=>data[k])];
 const r=await c.query(`insert into public.${table}(company_id,${columns}) values(${params.map((_,i)=>'$'+(i+1)).join(',')}) returning ${columns}`,params);
 return {record:r.rows[0],simulation:true,billed:false,provisioned:false};
}
