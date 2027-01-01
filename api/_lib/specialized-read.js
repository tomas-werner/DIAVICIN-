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
const propertyViews=Object.freeze({
 land:`select t.title_ref,t.version,r.module as source_module,r.form as source_form,r.status as source_status
 from public.imm_land t join public.records r on r.company_id=t.company_id and r.id=t.record_id
 where t.company_id=$1 order by t.title_ref,t.id limit $2 offset $3`,
 programs:`select l.title_ref,p.code,p.version,r.module as source_module,r.form as source_form,r.status as source_status
 from public.imm_program p join public.imm_land l on l.company_id=p.company_id and l.id=p.land_id join public.records r on r.company_id=p.company_id and r.id=p.record_id
 where p.company_id=$1 order by l.title_ref,p.code,p.id limit $2 offset $3`,
 buildings:`select p.code as program_code,b.code,b.version,r.status as source_status
 from public.imm_building b join public.imm_program p on p.company_id=b.company_id and p.id=b.program_id join public.records r on r.company_id=b.company_id and r.id=b.record_id
 where b.company_id=$1 order by p.code,b.code,b.id limit $2 offset $3`,
 units:`select p.code as program_code,b.code as building_code,l.code as level_code,u.code,u.version,u.surface_cm2::text,u.price_cents::text,u.currency,u.availability,r.status as source_status,
 (r.module='stock' and r.form='Lots / unités') as source_type_ok,exists(select 1 from public.record_lot_claims c where c.company_id=u.company_id and c.lot_id=u.record_id) as claim_present
 from public.imm_unit u join public.imm_level l on l.company_id=u.company_id and l.id=u.level_id join public.imm_building b on b.company_id=l.company_id and b.id=l.building_id
 join public.imm_program p on p.company_id=b.company_id and p.id=b.program_id join public.records r on r.company_id=u.company_id and r.id=u.record_id
 where u.company_id=$1 order by p.code,b.code,l.code,u.code,u.id limit $2 offset $3`
});
const domains=Object.freeze({master:{tables:['trade_parties','trade_items','trade_tariffs'],views:masterViews,flag:'DIAVICIN_MASTER_READ_PREVIEW_ENABLED',roles:['admin','reviewer']},property:{tables:['imm_land','imm_program','imm_building','imm_level','imm_unit'],views:propertyViews,flag:'DIAVICIN_PROPERTY_READ_PREVIEW_ENABLED',roles:['admin','reviewer']}});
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
