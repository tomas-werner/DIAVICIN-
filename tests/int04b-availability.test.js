import assert from 'node:assert/strict';
import {specializedRead} from '../api/_lib/specialized-read.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,role:'reviewer',product:'business'},q={domain:'property',view:'availability'};
const row={title_ref:'TEST-TITRE',program_code:'TEST',availability:'available',unit_count:3,claims_present:1,sources_to_review:2,identity:'NON'};
const fake=rows=>({query:async(sql,params)=>{
 if(sql.includes('pg_class'))return {rows:[{n:5}]};if(sql.includes('bool_or'))return {rows:[{unsafe:false}]};
 assert.match(sql,/where u.company_id=\$1/);assert.match(sql,/c.company_id=u.company_id and c.lot_id=u.record_id/);assert.match(sql,/r.company_id=u.company_id/);assert.deepEqual(params,[id,50,0]);return{rows};
}});
const x=await specializedRead(fake([row]),u,q);assert.equal(x.rows[0].sources_to_review,2);assert.equal(x.rows[0].claims_present,1);assert.match(x.rows[0].decision_status,/ND/);assert(!('identity' in x.rows[0]));
for(const r of [{...row,claims_present:4},{...row,sources_to_review:-1},{...row,availability:'guaranteed'}])await assert.rejects(specializedRead(fake([r]),u,q),/disponibilites_incoherentes/);
await assert.rejects(specializedRead(fake([]),{...u,product:'portal'},q),/lecture_specialisee_refusee/);
console.log('INT-04B disponibilités : états déclarés, anomalies, tenant, aucun acte OK');
