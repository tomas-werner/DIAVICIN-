import {check,current} from './decisions.js';
const domain='referentiels',base={legacy:['Identifiant historique fictif','uuid'],legacyVersion:['Version historique','number']};
const target={code:['Code canonique','ref'],canonicalVersion:['Version canonique approuvée','number']};
const valid=r=>r?.active&&r.status==='Validé';
const tables={legacy_party:'trade_parties',legacy_item:'trade_items',legacy_tariff:'trade_tariffs'};
async function linked(c,u,kind,id,version){
 const e=await current(c,u,domain,kind,id);
 check(e?.data.legacyVersion===version,'dependance_non_rapprochee');
 const canonical=await current(c,u,domain,kind==='legacy_party'?'party':'item',e.data.code);
 check(canonical?.version===e.data.canonicalVersion,'rapprochement_obsolete');
 return canonical;
}
export const reconciliation=Object.entries(tables).map(([kind,table])=>({
 domain,kind,fields:{...base,...(kind==='legacy_tariff'?{}:target)},key:d=>d.legacy,
 async verify(c,u,d){
  const r=(await c.query('select '+(kind==='legacy_party'?'id,version,code,kind,active,status':kind==='legacy_item'?'id,version,code,unit,active,status':'id,version,party_id,party_version,item_id,item_version,direction,currency,valid_from::text,valid_to::text,active,status')+
   ' from public.'+table+' where company_id=$1 and id=$2 order by version desc limit 1',[u.companyId,d.legacy])).rows[0];
  check(valid(r)&&r.version===d.legacyVersion,'legacy_inactif_ou_obsolete');
  if(kind==='legacy_tariff'){
   const party=await linked(c,u,'legacy_party',r.party_id,r.party_version),item=await linked(c,u,'legacy_item',r.item_id,r.item_version);
   check(r.currency==='MAD'&&party.data.from<=r.valid_from&&party.data.to>=r.valid_to&&item.data.from<=r.valid_from&&item.data.to>=r.valid_to&&
    (r.direction==='sales'?['client','mixte']:['fournisseur','mixte']).includes(party.data.type),'tarif_incompatible');
   return;
  }
  const canonical=await current(c,u,domain,kind==='legacy_party'?'party':'item',d.code);
  check(canonical&&canonical.version===d.canonicalVersion&&r.code===d.code,'canonical_incompatible');
  if(kind==='legacy_party'){
   check(({customer:'client',supplier:'fournisseur',both:'mixte'})[r.kind]===canonical.data.type,'qualite_incompatible');
   check(!(await c.query("select 1 from public.business_events where company_id=$1 and domain='referentiels' and kind='merge' and phase='approved' and code=$2",[u.companyId,d.code])).rows.length,'tiers_fusionne');
  }else{
   const unit=await current(c,u,domain,'unit',canonical.data.unit);
   check(unit?.data.type===r.unit,'unite_incompatible');
  }
  const duplicate=await c.query("select 1 from (select distinct on(code) code,data from public.business_events where company_id=$1 and domain='referentiels' and kind=$2 and phase='approved' order by code,version desc) x where code<>$3 and data->>'code'=$4",[u.companyId,kind,d.legacy,d.code]);
  check(!duplicate.rows.length,'rapprochement_en_double',409);
 }
}));
