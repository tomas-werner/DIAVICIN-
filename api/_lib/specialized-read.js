import {DbError} from './db.js';
import {validUuid,can} from './auth.js';
const masterViews=Object.freeze({
 parties:`select id,version,code,label,kind,active,status from (select distinct on(id) id,version,code,label,kind,active,status from public.trade_parties where company_id=$1 order by id,version desc) latest order by code,id limit $2 offset $3`,
 items:`select id,version,code,label,unit,active,status from (select distinct on(id) id,version,code,label,unit,active,status from public.trade_items where company_id=$1 order by id,version desc) latest order by code,id limit $2 offset $3`,
 tariffs:`select t.id,t.version,p.code as party_code,p.version as party_version,i.code as item_code,i.version as item_version,t.direction,t.currency,t.unit_net_cents::text,t.valid_from::text,t.valid_to::text,t.active,t.status
 from (select distinct on(id) id,company_id,version,party_id,party_version,item_id,item_version,direction,currency,unit_net_cents,valid_from,valid_to,active,status from public.trade_tariffs where company_id=$1 order by id,version desc) t
 join public.trade_parties p on p.company_id=t.company_id and p.id=t.party_id and p.version=t.party_version
 join public.trade_items i on i.company_id=t.company_id and i.id=t.item_id and i.version=t.item_version order by p.code,i.code,t.id limit $2 offset $3`
});
const domains=Object.freeze({master:{tables:['trade_parties','trade_items','trade_tariffs'],views:masterViews,flag:'DIAVICIN_MASTER_READ_PREVIEW_ENABLED',roles:['admin','reviewer']}});
export function domainConfig(domain){return typeof domain==='string'&&Object.hasOwn(domains,domain)?domains[domain]:null;}
export function specializedReader(user,domain){const d=domainConfig(domain);return Boolean(d&&user?.product==='business'&&d.roles.includes(user.role)&&can(user.role,'read')&&validUuid(user.companyId)&&validUuid(user.userId));}
export async function specializedRead(client,user,query={}){
 const {domain,view}=query,d=domainConfig(domain);if(!specializedReader(user,domain))throw new DbError('lecture_specialisee_refusee',403);
 const offset=query.offset===undefined?0:Number(query.offset);
 if(typeof view!=='string'||!Object.hasOwn(d.views,view)||!(query.offset===undefined||typeof query.offset==='string'&&/^\d{1,6}$/.test(query.offset))||!Number.isSafeInteger(offset)||offset<0||offset>100000)throw new DbError('vue_specialisee_invalide',422);
 const rls=await client.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=any($1::text[]) and c.relrowsecurity and c.relforcerowsecurity and row_security_active(c.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),c.relowner,'MEMBER')",[d.tables]);
 if(rls.rows[0]?.n!==d.tables.length)throw new DbError('rls_specialisee_non_prouvee');
 const rights=await client.query("select bool_or(has_any_column_privilege('public.'||t,'INSERT,UPDATE,REFERENCES,SELECT WITH GRANT OPTION') or has_table_privilege('public.'||t,'DELETE,TRUNCATE,TRIGGER')) as unsafe from unnest($1::text[]) as t",[d.tables]);
 if(rights.rows[0]?.unsafe!==false)throw new DbError('droits_specialises_excessifs');
 const result=await client.query(d.views[view],[user.companyId,50,offset]);
 return {domain,view,offset,rows:result.rows,readOnly:true};
}
