import {randomUUID} from 'node:crypto';
import {can,validUuid} from './auth.js';
import {DbError} from './db.js';
import {allowedForm} from './record-contract.js';
const choice=values=>({type:'select',values});
const ref={type:'ref'};
const integer=(min,max)=>({type:'integer',min,max});
const defs={
 settings:{module:'admin',form:'Paramètres',fields:{parameter:choice(['langue','format_date','delai_relance_jours']),value:{type:'setting'}}},
 establishment:{module:'referentiels',form:'Sociétés & établissements',fields:{code:ref,kind:choice(['siege','agence','chantier']),cityCode:ref}},
 bank:{module:'referentiels',form:'Banques',fields:{code:ref,kind:choice(['banque','caisse']),currency:choice(['MAD'])}},
 reminder:{module:'workflow',form:'Relances',fields:{recordId:{type:'uuid'},delayDays:integer(1,90),channel:choice(['interne'])}},
 notification:{module:'workflow',form:'Notifications',fields:{recordId:{type:'uuid'},event:choice(['validation','rejet','echeance']),channel:choice(['interne'])}}
};
export const proposalDefinitions=()=>structuredClone(defs);
const bad=(code,status=422)=>{throw new DbError(code,status)};
export function proposalAccess(user,kind,action='read'){
 return Object.hasOwn(defs,kind)&&user?.product==='business'&&validUuid(user.companyId)&&validUuid(user.userId)&&['admin','reviewer'].includes(user.role)&&can(user.role,action)&& (kind!=='settings'||user.role==='admin');
}
export function validateProposal(kind,data){
 const def=Object.hasOwn(defs,kind)?defs[kind]:null;
 if(!def||!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).sort().join('|')!==Object.keys(def.fields).sort().join('|'))bad('champs_proposition_invalides');
 const out={};
 for(const [key,f] of Object.entries(def.fields)){
  const v=data[key];
  if(f.type==='select'&&!f.values.includes(v)||f.type==='ref'&&(typeof v!=='string'||!/^FICTIF-[A-Z0-9-]{1,30}$/.test(v))||f.type==='uuid'&&!validUuid(v)||f.type==='integer'&&(!Number.isInteger(v)||v<f.min||v>f.max))bad('valeur_proposition_invalide');
  if(f.type==='setting'&&!(data.parameter==='langue'&&v==='fr'||data.parameter==='format_date'&&['JJ/MM/AAAA','AAAA-MM-JJ'].includes(v)||data.parameter==='delai_relance_jours'&&Number.isInteger(v)&&v>=1&&v<=90))bad('parametre_non_autorise');
  out[key]=v;
 }
 return out;
}
async function verifyReference(c,u,kind,data){
 if(kind==='reminder'||kind==='notification'){
  const r=await c.query("select module,form from public.records where company_id=$1 and id=$2",[u.companyId,data.recordId]);
  if(r.rows.length!==1||!allowedForm(r.rows[0].module,r.rows[0].form))bad('source_non_autorisee',403);
 }

}
const dto=(r,u)=>({id:r.id,version:r.version,kind:r.kind,data:r.data,status:r.status,actions:r.status==='Brouillon'&&r.author_id===u.userId?['edit','submit']:r.status==='En attente validation'&&r.author_id!==u.userId&&can(u.role,'approve')?['approve','reject']:[]});
export async function proposalStore(c,u,kind,action,input={}){
 const permission=action==='approve'||action==='reject'?'approve':action==='list'?'read':action==='submit'?'submit':'create';
 if(!proposalAccess(u,kind,permission))bad('proposition_refusee',403);
 const proof=await c.query("select count(*)::int as n from pg_class n join pg_namespace s on s.oid=n.relnamespace where s.nspname='public' and n.relname='specialized_proposals' and n.relrowsecurity and n.relforcerowsecurity and row_security_active(n.oid) and not pg_has_role((select oid from pg_roles where rolname=current_user),n.relowner,'MEMBER')");
 if(proof.rows[0]?.n!==1)bad('rls_proposition_non_prouvee',503);
 const grants=await c.query("select (has_any_column_privilege('public.specialized_proposals','UPDATE,INSERT WITH GRANT OPTION') or has_table_privilege('public.specialized_proposals','DELETE,TRUNCATE,TRIGGER')) as unsafe");
 if(grants.rows[0]?.unsafe!==false)bad('droits_proposition_excessifs',503);
 if(action==='list'){
  const offset=input.offset===undefined?0:Number(input.offset);if(!Number.isSafeInteger(offset)||offset<0||offset>100000)bad('pagination_invalide');
  const r=await c.query("select id,version,kind,data,status,author_id from (select distinct on(id) id,version,kind,data,status,author_id from public.specialized_proposals where company_id=$1 and kind=$2 order by id,version desc) latest order by id limit 50 offset $3",[u.companyId,kind,offset]);return {rows:r.rows.map(row=>dto(row,u)),effective:false};
 }
 if(action==='create'){
  const data=validateProposal(kind,input.data);await verifyReference(c,u,kind,data);
  const r=await c.query("insert into public.specialized_proposals(company_id,id,version,kind,data,status,author_id,actor_id) values($1,$2,1,$3,$4::jsonb,'Brouillon',$5,$5) returning id,version,kind,data,status,author_id",[u.companyId,randomUUID(),kind,JSON.stringify(data),u.userId]);return {record:dto(r.rows[0],u),effective:false};
 }
 if(!['edit','submit','approve','reject'].includes(action)||!validUuid(input.id)||!Number.isSafeInteger(input.version)||input.version<1)bad('action_proposition_invalide');
 await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))",[u.companyId+'|'+input.id]);
 const r=await c.query("select id,version,kind,data,status,author_id from public.specialized_proposals where company_id=$1 and kind=$2 and id=$3 order by version desc limit 1",[u.companyId,kind,input.id]);
 const old=r.rows[0];if(!old)bad('proposition_absente',404);if(old.version!==input.version)bad('version_obsolete',409);
 const owner=old.author_id===u.userId;
 if(['edit','submit'].includes(action)&&(!owner||old.status!=='Brouillon')||['approve','reject'].includes(action)&&(owner||old.status!=='En attente validation'))bad('transition_proposition_refusee',403);
 const data=action==='edit'?validateProposal(kind,input.data):validateProposal(kind,old.data);await verifyReference(c,u,kind,data);
 const status={edit:'Brouillon',submit:'En attente validation',approve:'Validé',reject:'Rejeté'}[action];
 const x=await c.query("insert into public.specialized_proposals(company_id,id,version,previous_version,kind,data,status,author_id,actor_id) values($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9) returning id,version,kind,data,status,author_id",[u.companyId,old.id,old.version+1,old.version,kind,JSON.stringify(data),status,old.author_id,u.userId]);return {record:dto(x.rows[0],u),effective:false};
}
