import {DbError} from '../db.js';
import {validUuid,can} from '../auth.js';

export function check(ok,code='saisie_invalide',status=422){
  if(!ok)throw new DbError(code,status);
}
export const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)
  &&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function validate(fields,data){
  check(data&&typeof data==='object'&&!Array.isArray(data)&&Object.keys(data).length===Object.keys(fields).length);
  for(const [key,[,type]] of Object.entries(fields)){
    const v=data[key];
    check(Object.hasOwn(data,key)&&(Array.isArray(type)?type.includes(v)
      :type==='ref'?typeof v==='string'&&/^FICTIF-[A-Z0-9-]{1,30}$/.test(v)
      :type==='uuid'?validUuid(v)&&v===v.toLowerCase()
      :type==='month'?typeof v==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v)
      :type==='date'?date(v)
      :type==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=100000000),'champ_invalide');
  }
}
export async function lock(c,...keys){
  await c.query('select pg_advisory_xact_lock(hashtextextended($1,0))',[keys.join('|')]);
}
export async function current(c,u,domain,kind,code){
  return (await c.query(`select data,version,recorded_at from public.business_events
    where company_id=$1 and domain=$2 and kind=$3 and code=$4 and phase='approved'
    order by version desc limit 1`,[u.companyId,domain,kind,code])).rows[0];
}
function expose(row,u){
  const {code,version,data,phase,recorded_at,author_id}=row;
  return {code,version,data,phase,recorded_at,review:phase==='pending'&&author_id!==u.userId};
}
export async function decide(c,u,def,action,input={}){
  const {domain,kind,fields}=def;
  check(u?.product==='business'&&validUuid(u.companyId)&&validUuid(u.userId)
    &&(u.role==='admin'||(domain!=='admin'&&u.role==='reviewer'))
    &&can(u.role,action==='list'?'read':action==='propose'?'create':'approve'),'operation_refusee',403);
  if(['admin','finance'].includes(domain))check(u.mfa===true,'mfa_requise',403);
  const proof=await c.query(`select relforcerowsecurity and row_security_active(oid)
    and not pg_has_role(current_user,relowner,'MEMBER')
    and not has_any_column_privilege(oid,'UPDATE,INSERT WITH GRANT OPTION')
    and not has_table_privilege(oid,'DELETE,TRUNCATE,TRIGGER') as safe
    from pg_class where oid='public.business_events'::regclass`);
  check(proof.rows[0]?.safe===true,'registre_non_protege',503);
  const args=[u.companyId,domain,kind];
  if(action==='list'){
    const offset=Number(input.offset??0);
    check(Number.isSafeInteger(offset)&&offset>=0&&offset<=100000);
    const {rows}=await c.query(`select * from (
      select distinct on(code) code,version,phase,data,author_id,recorded_at
      from public.business_events where company_id=$1 and domain=$2 and kind=$3
      order by code,version desc) latest order by recorded_at desc,code limit 51 offset $4`,[...args,offset]);
    return {fields,rows:rows.slice(0,50).map(r=>expose(r,u)),more:rows.length>50};
  }
  check(['propose','approve','reject'].includes(action)&&Number.isSafeInteger(input.version)&&input.version>=0);
  const propose=action==='propose';
  if(propose)validate(fields,input.data);
  const code=propose?def.key(input.data):input.code;
  if(propose&&input.code!==undefined)check(code===input.code,'cle_immuable');
  check(typeof code==='string'&&code.length>0&&code.length<=100);
  await lock(c,...args.slice(0,2));
  const old=(await c.query(`select version,author_id,phase,data from public.business_events
    where company_id=$1 and domain=$2 and kind=$3 and code=$4 order by version desc limit 1`,[...args,code])).rows[0];
  check((old?.version??0)===input.version,'version_obsolete',409);
  if(propose)check(old?.phase!=='pending','decision_en_attente',409);
  else check(old?.phase==='pending'&&old.author_id!==u.userId&&!Object.hasOwn(input,'data'),'revue_refusee',403);
  const data=propose?input.data:old.data;
  validate(fields,data);
  const phase={propose:'pending',approve:'approved',reject:'rejected'}[action];
  if(action!=='reject')await def.verify(c,u,data,phase);
  const result=await c.query(`insert into public.business_events
    (company_id,domain,kind,code,version,phase,author_id,actor_id,data)
    values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *`,
    [...args,code,input.version+1,phase,propose?u.userId:old.author_id,u.userId,data]);
  if(phase==='approved'&&def.apply)await def.apply(c,u,result.rows[0]);
  return {record:expose(result.rows[0],u)};
}
