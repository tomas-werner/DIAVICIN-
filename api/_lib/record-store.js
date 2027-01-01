import {createHash} from 'node:crypto';
import {validUuid,can} from './auth.js';
import {DbError,buildInsertRecord,buildListRecords} from './db.js';
import {RECORD_FORMS} from './record-catalog.js';
import {allowedForm,needsLotClaim,specializedModules,validateNativeFields} from './record-contract.js';
export {needsLotClaim} from './record-contract.js';
import {chainEntry} from './audit-chain.js';
import {decideAccess} from './abac.js';
import {TRANSITIONS,transition,validateRecord} from './workflow.js';

const BLOCKED_MODULES=new Set(specializedModules());
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const norm=v=>String(v??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const bad=(code,status=422)=>{throw new DbError(code,status);};
function validateData(module,form,data){
  const valid=validateNativeFields(module,form,data);
  if(!valid.ok)bad(valid.error);
  const out=valid.data;
  if(JSON.stringify(out).length>100000||validateRecord(out).length)bad('donnees_invalides');
  return out;
}
function decimal(value,maxDecimals=2,nonnegative=false){
  if(value===undefined||value===null||value==='')return null;
  const s=String(value).trim().replace(',','.');
  if(!(new RegExp('^-?\\d{1,12}(?:\\.\\d{1,'+maxDecimals+'})?$')).test(s)||nonnegative&&s.startsWith('-'))bad('montant_invalide');
  return s;
}
function cents(s){if(s===null)return null;const negative=s.startsWith('-'),[whole,frac='']=s.replace(/^-/,'').split('.');return (BigInt(whole)*100n+BigInt(frac.padEnd(2,'0')))*(negative?-1n:1n);}
function money(data){
  const ht=decimal(data['Montant HT']),vat=decimal(data['TVA %'],4,true),ttc=decimal(data['Montant TTC']);
  if(ht!==null&&vat===null)bad('taux_tva_requis');
  let expected=null;
  if(ht!==null&&vat!==null){
    const [w,f='']=vat.split('.'),rates=BigInt(w)*10000n+BigInt(f.padEnd(4,'0'));
    if(rates>1000000n)bad('taux_tva_invalide');
    const raw=cents(ht)*(1000000n+rates),rounded=(raw<0n?-1n:1n)*((raw<0n?-raw:raw)+500000n)/1000000n;
    if(ttc!==null&&cents(ttc)!==rounded)bad('ttc_incoherent');
    const abs=rounded<0n?-rounded:rounded;expected=(rounded<0n?'-':'')+String(abs/100n)+'.'+String(abs%100n).padStart(2,'0');
    data['Montant TTC']=expected;
  }
  return {amountHt:ht,vatRate:vat,amountTtc:ttc??expected};
}
async function lockTenant(client,user){await client.query("select pg_advisory_xact_lock(hashtextextended($1,0))",[user.companyId]);}
async function appendAudit(client,user,action,id,reason=''){
  const prev=await client.query("select seq,hash from public.audit_events where company_id=$1 order by seq desc limit 1",[user.companyId]);
  const p=prev.rows[0];const entry=chainEntry(p?{seq:Number(p.seq),hash:p.hash,tenantId:user.companyId}:null,{tenantId:user.companyId,actor:user.userId,action,at:new Date().toISOString(),detail:id+(reason?':'+hash(reason):'')});
  if(!entry.ok)bad('audit_invalide',503);
  await client.query("insert into public.audit_events(company_id,seq,prev_hash,hash,actor_id,action,at_iso,detail) values($1,$2,$3,$4,$5,$6,$7,$8)",[user.companyId,entry.seq,entry.prevHash,entry.hash,user.userId,action,entry.at,entry.detail]);
}
export function recordActions(user,r){
  if(!can(user.role,'create')||!allowedForm(r.module,r.form))return [];
  return Object.entries(TRANSITIONS).filter(([action,rule])=>can(user.role,rule.perm)&&rule.from.includes(r.status)&&!(rule.notCreator&&r.created_by===user.userId)&&!(action==='cancel'&&r.status==='Validé'&&needsLotClaim(r.module,r.form))).map(([action])=>action);
}
export async function listRecords(client,user,query={}){
  if(query.module&&(typeof query.module!=='string'||!Object.hasOwn(RECORD_FORMS,query.module)))bad('module_inconnu');
  if(query.module&&BLOCKED_MODULES.has(query.module))bad('module_specialise',403);
  if(query.form&&(!query.module||!allowedForm(query.module,query.form)))bad('formulaire_inconnu');
  const available=query.availableLot!==undefined;
  if(available&&(query.availableLot!=='1'||query.module!=='stock'||query.form!=='Lots / unités'||query.status!=='Validé'))bad('filtre_lot_invalide');
  const built=buildListRecords({companyId:user.companyId,module:query.module,form:query.form,status:query.status,limit:query.limit,offset:query.offset});
  const visible=Object.entries(RECORD_FORMS).flatMap(([module,forms])=>forms.filter(form=>allowedForm(module,form)).map(form=>({module,form})));
  built.text=built.text.replace('where company_id=$1','where company_id=$1 and not (module=any($7::text[])) and exists (select 1 from jsonb_to_recordset($8::jsonb) as allowed(module text,form text) where allowed.module=records.module and allowed.form=records.form)');
  built.values.push([...BLOCKED_MODULES],JSON.stringify(visible));
  if(available)built.text=built.text.replace('order by created_at desc,id','and not exists (select 1 from public.record_lot_claims c where c.company_id=records.company_id and c.lot_id=records.id) order by created_at desc,id');
  return {records:(await client.query(built.text,built.values)).rows.map(({created_by,...r})=>({...r,editable:created_by===user.userId&&can(user.role,'update')&&['Brouillon','Rejeté'].includes(r.status),actions:recordActions(user,{...r,created_by})}))};
}
export async function createRecord(client,user,input={}){
  const {module,form,lotId}=input;if(!allowedForm(module,form))bad('formulaire_inconnu');
  const data=validateData(module,form,input.data),amounts=money(data),claim=needsLotClaim(module,form);
  if(claim&&!validUuid(lotId))bad('lot_canonique_requis');
  if(!claim&&lotId!==undefined)bad('lot_non_applicable');
  const identity=hash([module,form,norm(data['Référence'])]);
  await lockTenant(client,user);
  // Même identité de formulaire, indépendamment du prix / libellé modifié.
  const built=buildInsertRecord({companyId:user.companyId,module,form,data,...amounts,createdBy:user.userId,idempotencyKey:identity});
  const result=await client.query(built.text,built.values);
  if(!result.rows.length)bad('reference_deja_utilisee',409);
  const rec=result.rows[0];
  if(claim){
    const unit=await client.query("select id from public.records where company_id=$1 and id=$2 and module='stock' and form='Lots / unités' and status='Validé' for update",[user.companyId,lotId]);
    if(!unit.rows.length)bad('lot_non_disponible',409);
    // Contrainte unique par tenant + lot et FK composites : protège les requêtes simultanées.
    const claimed=await client.query("insert into public.record_lot_claims(company_id,lot_id,record_id) values($1,$2,$3) on conflict(company_id,lot_id) do nothing returning lot_id",[user.companyId,lotId,rec.id]);
    if(!claimed.rows.length)bad('lot_deja_reserve',409);
  }
  await appendAudit(client,user,'record.create',rec.id);
  return {record:rec};
}
export async function updateRecord(client,user,input={}){
  if(!validUuid(input.id)||!Number.isSafeInteger(input.version)||input.version<1)bad('edition_invalide');
  if(['module','form','lotId','status','createdBy'].some(k=>Object.hasOwn(input,k)))bad('identite_fiche_immuable',403);
  await lockTenant(client,user);
  const locked=await client.query("select id,module,form,status,created_by,row_version,data from public.records where company_id=$1 and id=$2 for update",[user.companyId,input.id]);
  const record=locked.rows[0];
  if(!record||!allowedForm(record.module,record.form))bad('fiche_introuvable',404);
  if(Number(record.row_version)!==input.version)bad('version_obsolete',409);
  const decision=decideAccess({...user,email:user.userId},'update',{companyId:user.companyId,product:'business',status:record.status,createdBy:record.created_by},{requireCompanyId:true});
  if(!decision.allowed)bad(decision.reason,403);
  if(!['Brouillon','Rejeté'].includes(record.status))bad('edition_statut_refusee',409);
  // Seul le créateur peut modifier le brouillon : l'approbateur ne peut pas fabriquer sa propre pièce.
  if(record.created_by!==user.userId)bad('editeur_non_createur',403);
  const data=validateData(record.module,record.form,input.data);
  if(data['Référence']!==record.data?.['Référence'])bad('reference_immuable',409);
  if(needsLotClaim(record.module,record.form)){
    for(const key of ['Lot','Lot / unité','Référence lot','Titre foncier'])if((data[key]??null)!==(record.data?.[key]??null))bad('lot_canonique_immuable',409);
  }
  const amounts=money(data);
  const result=await client.query("update public.records set data=$3::jsonb,amount_ht=$4,vat_rate=$5,amount_ttc=$6,row_version=row_version+1 where company_id=$1 and id=$2 and row_version=$7 returning id,status,row_version,updated_at",[user.companyId,input.id,JSON.stringify(data),amounts.amountHt,amounts.vatRate,amounts.amountTtc,input.version]);
  if(!result.rows.length)bad('version_obsolete',409);
  await appendAudit(client,user,'record.update',input.id);
  return {record:result.rows[0]};
}
export async function transitionRecord(client,user,input={}){
  if(!validUuid(input.id)||!Number.isSafeInteger(input.version)||input.version<1||!Object.hasOwn(TRANSITIONS,input.transition))bad('transition_invalide');
  await lockTenant(client,user);
  const locked=await client.query("select id,module,form,status,created_by,row_version from public.records where company_id=$1 and id=$2 for update",[user.companyId,input.id]);
  const record=locked.rows[0];if(!record||!allowedForm(record.module,record.form))bad('fiche_introuvable',404);
  if(Number(record.row_version)!==input.version)bad('version_obsolete',409);
  const rule=TRANSITIONS[input.transition];
  if(input.transition==='cancel'&&record.status==='Validé'&&needsLotClaim(record.module,record.form))bad('annulation_vente_validee_a_arbitrer',409);
  if(input.transition==='cancel'&&record.module==='stock'&&record.form==='Lots / unités'){
    const claim=await client.query('select lot_id from public.record_lot_claims where company_id=$1 and lot_id=$2',[user.companyId,record.id]);if(claim.rows.length)bad('lot_deja_reserve',409);
  }
  const decision=decideAccess({...user,email:user.userId},rule.perm,{companyId:user.companyId,product:'business',status:record.status,createdBy:record.created_by},{requireCompanyId:true});
  if(!decision.allowed)bad(decision.reason,403);
  if(typeof input.reason!=='undefined'&&(typeof input.reason!=='string'||input.reason.length>500))bad('motif_invalide');
  const next=transition({status:record.status,createdBy:record.created_by,version:input.version},input.transition,{email:user.userId,role:user.role},input.reason);
  if(!next.ok)bad(next.error);
  const update=await client.query("update public.records set status=$3,row_version=row_version+1 where company_id=$1 and id=$2 and row_version=$4 returning id,status,row_version",[user.companyId,input.id,next.record.status,input.version]);
  if(!update.rows.length)bad('version_obsolete',409);
  // Annulé ne libère qu'après transition humaine autorisée ; rejet conserve la réservation.
  if(next.record.status==='Annulé')await client.query("delete from public.record_lot_claims where company_id=$1 and record_id=$2",[user.companyId,input.id]);
  await appendAudit(client,user,'record.'+input.transition,input.id,input.reason||'');
  return {record:update.rows[0]};
}
