// Contrat de simulation/revue de stock physique, distinct des lots immobiliers.
// Aucune écriture de stock, comptable, ni réservation. Instantanés autoritatifs requis.
import {validUuid,can} from './auth.js';
const fail=error=>({ok:false,error});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=120;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const approved=x=>x?.status==='Validé'&&uuid(x.authorId)&&uuid(x.approverId)&&x.authorId!==x.approverId;
const versioned=(x,t)=>x&&x.companyId===t&&str(x.id)&&pos(x.version);
const actorOk=(a,t)=>a?.human===true&&a.product==='business'&&a.companyId===t&&uuid(a.userId)&&can(a.role,'approve');
const safe=n=>n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER);
const sum=(a,f)=>a.reduce((n,x)=>n+BigInt(f(x)),0n);
const layerSort=(a,b)=>a.receivedOn<b.receivedOn?-1:a.receivedOn>b.receivedOn?1:a.id<b.id?-1:a.id>b.id?1:0;
const tracked=(l,item)=>item.tracking==='serial'?str(l.serial)&&l.quantity===1&&!l.lot:item.tracking==='lot'?str(l.lot)&&!l.serial:!l.lot&&!l.serial;
function snapshot(s,item,policy,tenant,on){
 if(!versioned(s,tenant)||s.itemId!==item.id||s.itemVersion!==item.version||!str(s.warehouseId)||s.currency!=='MAD'||!date(s.asOf)||s.asOf>on||s.policyVersion!==policy.version||s.policyId!==policy.id||!nat(s.quantity)||!nat(s.valueCents)||!Array.isArray(s.layers)||s.layers.length>10000)return null;
 const layerIds=new Set(),serials=new Set();
 for(const l of s.layers){
  if(!l||!str(l.id)||layerIds.has(l.id)||!date(l.receivedOn)||l.receivedOn>s.asOf||!pos(l.quantity)||!tracked(l,item))return null;
  layerIds.add(l.id);
  if(l.serial){if(serials.has(l.serial))return null;serials.add(l.serial)}
  if(policy.method==='FIFO'?!nat(l.valueCents):l.valueCents!==undefined)return null;
 }
 if(sum(s.layers,l=>l.quantity)!==BigInt(s.quantity)||policy.method==='FIFO'&&sum(s.layers,l=>l.valueCents)!==BigInt(s.valueCents)||s.quantity===0&&s.valueCents!==0)return null;
 return {...s,layers:s.layers.map(l=>({...l})).sort(layerSort)};
}
function remove(s,qty,move,item,policy){
 const eligible=l=>item.tracking==='lot'?l.lot===move.lot:item.tracking==='serial'?move.serials.includes(l.serial):true;
 if(sum(s.layers.filter(eligible),l=>l.quantity)<BigInt(qty))return null;
 let remaining=qty,cost=0n;const removed=[];
 // CMP is warehouse-wide; cost is allocated with floor and the final residual retained to exhaustion.
 const pool=policy.method==='CMP'?qty===s.quantity?BigInt(s.valueCents):BigInt(s.valueCents)*BigInt(qty)/BigInt(s.quantity):null;
 for(const l of s.layers){
  if(!remaining||!eligible(l))continue;
  const taken=Math.min(remaining,l.quantity);let value;
  if(policy.method==='FIFO'){value=taken===l.quantity?BigInt(l.valueCents):BigInt(l.valueCents)*BigInt(taken)/BigInt(l.quantity);l.valueCents-=Number(value)}
  else value=0n;
  l.quantity-=taken;remaining-=taken;cost+=value;
  removed.push({sourceLayerId:l.id,quantity:taken,valueCents:Number(value),...(l.lot?{lot:l.lot}:{}),...(l.serial?{serial:l.serial}:{})});
 }
 if(pool!==null){cost=pool;let left=pool;for(let i=0;i<removed.length;i++){const r=removed[i],v=i===removed.length-1?left:pool*BigInt(r.quantity)/BigInt(qty);r.valueCents=Number(v);left-=v}}
 s.layers=s.layers.filter(l=>l.quantity>0);s.quantity-=qty;s.valueCents-=Number(cost);return {removed,cost};
}
function add(s,items,on,move,policy){
 const qty=sum(items,l=>l.quantity),value=sum(items,l=>l.valueCents);
 if(!safe(BigInt(s.quantity)+qty)||!safe(BigInt(s.valueCents)+value))return false;
 for(const [i,l] of items.entries()){
  const id=JSON.stringify([move.id,i]);if(id.length>120||s.layers.some(x=>x.id===id))return false;
  s.layers.push({id,receivedOn:on,quantity:l.quantity,...(policy.method==='FIFO'?{valueCents:l.valueCents}:{}),...(l.lot?{lot:l.lot}:{}),...(l.serial?{serial:l.serial}:{})});
 }
 s.quantity+=Number(qty);s.valueCents+=Number(value);s.asOf=on;s.layers.sort(layerSort);return true;
}
export function reviewPhysicalMovement({tenant,actor,item,policy,warehouses,snapshots,movement,source}={}){
 if(!uuid(tenant)||!actorOk(actor,tenant)||!versioned(item,tenant)||!approved(item)||item.active!==true||item.kind!=='physical'||!str(item.unit)||!['none','lot','serial'].includes(item.tracking))return fail('article_physique_ou_acteur');
 if(!versioned(policy,tenant)||!approved(policy)||policy.active!==true||!['FIFO','CMP'].includes(policy.method)||policy.rounding!=='floor_residual'||!date(policy.from)||!date(policy.to)||!str(policy.period)||policy.periodStatus!=='open')return fail('politique_non_approuvee');
 const m=movement;
 if(!versioned(m,tenant)||!approved(m)||m.authorId===actor.userId||m.approverId===actor.userId||m.itemId!==item.id||m.itemVersion!==item.version||m.policyId!==policy.id||m.policyVersion!==policy.version||m.currency!=='MAD'||!date(m.date)||m.date<policy.from||m.date>policy.to||m.date.slice(0,7)!==policy.period||!['entry','issue','transfer','count'].includes(m.kind))return fail('mouvement_version_periode');
 const expectedType={entry:'receipt',issue:'issue_order',transfer:'transfer_order',count:'inventory_count'}[m.kind];
 if(!versioned(source,tenant)||!approved(source)||source.id!==m.sourceId||source.version!==m.sourceVersion||source.kind!==expectedType||source.itemId!==item.id||source.itemVersion!==item.version||!date(source.date)||source.date>m.date||source.consumed!==false)return fail('source_non_validee');
 if(!Array.isArray(warehouses)||!warehouses.length||warehouses.length>500||!Array.isArray(snapshots)||snapshots.length!==warehouses.length)return fail('inventaire_perimetre');
 const wh=new Map();for(const w of warehouses){if(!versioned(w,tenant)||!approved(w)||w.active!==true||wh.has(w.id))return fail('entrepot_non_valide');wh.set(w.id,w)}
 const states=new Map(),serials=new Set();
 for(const s of snapshots){
  const v=snapshot(s,item,policy,tenant,m.date);
  if(!v||states.has(v.warehouseId)||!wh.has(v.warehouseId)||v.warehouseVersion!==wh.get(v.warehouseId).version)return fail('snapshot_non_valide');
  for(const l of v.layers)if(l.serial){if(serials.has(l.serial))return fail('serie_dupliquee');serials.add(l.serial)}
  states.set(v.warehouseId,v);
 }
 const from=states.get(m.fromWarehouseId),to=states.get(m.toWarehouseId),primary=m.kind==='entry'?to:from;
 if(!primary||m.snapshotVersion!==primary.version||source.fromWarehouseId!==m.fromWarehouseId||source.toWarehouseId!==m.toWarehouseId||
 (m.kind==='entry'&&m.fromWarehouseId!==undefined)||(m.kind==='issue'&&m.toWarehouseId!==undefined)||(m.kind==='count'&&m.toWarehouseId!==undefined)||
 m.kind==='transfer'&&(!to||from.warehouseId===to.warehouseId||m.toSnapshotVersion!==to.version))return fail('entrepot_ou_version');
 let qty=m.quantity,kind=m.kind;
 if(kind==='count'){
  if(!nat(m.countedQuantity)||source.countedQuantity!==m.countedQuantity||m.quantity!==undefined||source.snapshotVersion!==primary.version||item.tracking!=='none'||!str(m.reason))return fail('inventaire_revue_manuelle');
  qty=Math.abs(m.countedQuantity-primary.quantity);if(qty===0)return {ok:true,decision:'aucun_ecart',automaticActions:0,valueCents:0,states:[primary]};
  kind=m.countedQuantity>primary.quantity?'entry':'issue';
 }else if(!pos(qty)||source.quantity!==qty)return fail('quantite_source');
 if(item.tracking==='lot'&&(!str(m.lot)||source.lot!==m.lot)||item.tracking==='serial'&&(!Array.isArray(m.serials)||m.serials.length!==qty||m.serials.some(s=>!str(s))||new Set(m.serials).size!==qty||JSON.stringify(m.serials)!==JSON.stringify(source.serials)))return fail('lot_serie_source');
 if(item.tracking==='none'&&(m.lot!==undefined||m.serials!==undefined)||item.tracking==='lot'&&m.serials!==undefined||item.tracking==='serial'&&m.lot!==undefined)return fail('suivi_article');
 let cost=0n,detail=[];
 if(kind==='entry'){
  if(!nat(source.costCents)||source.costBasisApproved!==true)return fail('cout_entree_non_valide');
  cost=BigInt(source.costCents);
  if(item.tracking==='serial'){
   if(m.serials.some(s=>serials.has(s))||!Array.isArray(source.serialCosts)||source.serialCosts.length!==qty||source.serialCosts.some(x=>!nat(x))||sum(source.serialCosts,x=>x)!==cost)return fail('cout_serie_ou_doublon');
   detail=m.serials.map((serial,i)=>({serial,quantity:1,valueCents:source.serialCosts[i]}));
  }else detail=[{quantity:qty,valueCents:Number(cost),...(m.lot?{lot:m.lot}:{})}];
  if(!add(primary,detail,m.date,m,policy))return fail('capacite_ou_doublon');
 }else{
  const removed=remove(primary,qty,m,item,policy);if(!removed)return fail('stock_insuffisant');
  cost=removed.cost;detail=removed.removed;primary.asOf=m.date;
  if(kind==='transfer'&&!add(to,detail,m.date,m,policy))return fail('capacite_destination');
 }
 return {ok:true,decision:'proposition_mouvement_a_valider',kind:m.kind,quantity:qty,valueCents:Number(cost),detail,
   versions:[primary,...(kind==='transfer'?[to]:[])].map(s=>({id:s.id,version:s.version})),states:[primary,...(kind==='transfer'?[to]:[])],automaticActions:0};
}
