import assert from 'node:assert/strict';
import {actor,id,fixture} from './helpers/preview.mjs';
import {buildRegistry} from '../tools/registry-288.mjs';
import {createRecord,updateRecord,listRecords,transitionRecord,needsLotClaim} from '../api/_lib/record-store.js';
import {operationsHandler} from '../api/operations.js';
import {KPI_CONTRACT_ROWS} from '../api/_lib/kpi-contract-data.js';

const all=buildRegistry();
const generic=all.filter(r=>r.kind==='generique');
const restricted=all.filter(r=>r.kind==='specialise');
assert.deepEqual([generic.length,restricted.length,all.filter(r=>r.kind==='historique').length],[119,54,115]);
assert.equal(KPI_CONTRACT_ROWS.length,192);
assert.equal(new Set(KPI_CONTRACT_ROWS.map(row=>row[0])).size,192);
const owner=actor(11),reviewer=actor(13,'reviewer'),other=actor(21);
// Un refus de requête doit précéder l'ouverture d'une connexion.
const preview={VERCEL_ENV:'preview',DIAVICIN_OPERATIONS_PREVIEW_ENABLED:'1',DIAVICIN_DB_PREVIEW_ENABLED:'1',DATABASE_URL:'fixture'};
const headers={'x-diavicin-expected-identity':owner.companyId+'|'+owner.userId};
let connections=0;
async function refused(status,req={},user=owner,env=preview){
  const handler=operationsHandler({env,authorize:async()=>user,connect:async()=>{connections++;throw Error('connexion inattendue')}});
  const res={setHeader(name,value){assert.deepEqual([name,value],['Cache-Control','no-store'])},
    status(n){this.code=n;return this},json(result){this.result=result}};
  await handler({method:'GET',headers,query:{kind:'party'},...req},res);
  assert.equal(res.code,status);
  assert.equal(res.result.ok,false);
}
await refused(405,{method:'DELETE'});
await refused(403,{headers:{}});
await refused(403,{},other);
await refused(403,{},{...owner,product:'portal'});
await refused(403,{},{...owner,product:'saas'});
await refused(503,{},owner,{...preview,VERCEL_ENV:'production'});
await refused(503,{},owner,{...preview,DIAVICIN_OPERATIONS_PREVIEW_ENABLED:'0'});
await refused(503,{},owner,{...preview,DIAVICIN_DB_PREVIEW_ENABLED:'0'});
await refused(422,{method:'POST',body:{action:'list'}});
assert.equal(connections,0);

await fixture(async(db,as)=>{
  for(const {module,form} of restricted){
    await assert.rejects(as(owner,c=>listRecords(c,owner,{module,form})),/module_specialise/);
    await assert.rejects(as(owner,c=>createRecord(c,owner,{module,form,data:{}})),/formulaire_inconnu/);
  }
  let lots=0;
  for(const [i,{module,form}] of generic.entries()){
    const data={'Référence':'FICTIF-'+i,'Libellé':'Fictif'};
    const input={module,form,data};
    if(needsLotClaim(module,form)){
      input.lotId=id(1000+i);
      await db.query("insert into records(id,company_id,module,form,status) values($1,$2,'stock','Lots / unités','Validé')",[input.lotId,owner.companyId]);
      lots++;
    }
    const {record}=await as(owner,c=>createRecord(c,owner,input));
    const modified={...data,'Libellé':'Modifié'};
    const changed=await as(owner,c=>updateRecord(c,owner,{id:record.id,version:1,data:modified}));
    assert.equal(changed.record.id,record.id);
    const move=(u,version,transition)=>as(u,c=>transitionRecord(c,u,{id:record.id,version,transition}));
    await move(owner,2,'submit');
    await assert.rejects(move(owner,3,'approve'),/separation_des_taches/);
    assert.equal((await move(reviewer,3,'approve')).record.status,'Validé');
    const list=u=>as(u,c=>listRecords(c,u,{module,form}));
    const saved=(await list(owner)).records.find(r=>r.id===record.id);
    assert.equal(saved.data['Libellé'],'Modifié');
    assert.equal(saved.status,'Validé');
    assert.deepEqual((await list(other)).records,[]);
  }
  assert.equal(lots,5);
  const count=async table=>(await db.query('select count(*)::int as n from '+table)).rows[0].n;
  assert.equal(await count('record_lot_claims'),lots);
  assert.equal(await count('audit_events'),4*generic.length);
});
console.log('REC04 OK — 119 cycles, 476 événements, 5 réservations, 54 refus du CRUD spécialisé, 115 historiques inventoriés, 192 identifiants KPI.');
