import assert from 'node:assert/strict';
import {inventory,checkFieldMapping} from '../tools/historical-fields.mjs';
const all=inventory();
assert.equal(all.length,115);
assert.equal(all.flatMap(f=>f.fields).length,1645);
const entries=all.map(f=>({
  decision:{id:f.id,decision:'conserver_brouillon',target:null,provenanceRef:'PREUVE-SOURCE-'+f.id,reviewRef:'PREUVE-REVUE-'+f.id},
  fields:f.fields.map(({ordinal})=>({ordinal,targetOrdinal:null,ruleRef:null}))
}));
assert.deepEqual(checkFieldMapping(entries),{ok:true,linked:0,retained:1645,remaining:0,writes:0,executionAuthorized:false,scope:'structure_seulement'});
const fusion={...entries[1],decision:{...entries[1].decision,decision:'fusion',target:'native:crm|Prospects'},
  fields:entries[1].fields.map(f=>({...f,targetOrdinal:f.ordinal}))};
assert.equal(checkFieldMapping([fusion]).linked,4);
for(const change of [
  e=>e.fields.pop(),e=>e.fields[0].ordinal=2,e=>e.fields[0].targetOrdinal=2,
  e=>e.fields[0].targetOrdinal=999,e=>e.fields[0].value='FICTIF',
  e=>e.decision.provenanceRef=[e.decision.provenanceRef],e=>e.decision.target='native:rh|Employés'
]){
  const x=structuredClone(fusion);change(x);
  const r=checkFieldMapping([x]);assert(!r.ok&&!r.executionAuthorized&&r.writes===0);
}
assert.equal(checkFieldMapping([]).remaining,115);
console.log('HIST04 — 115 ordinaux, 1 645 champs, provenance, cardinalités, aucune écriture');
