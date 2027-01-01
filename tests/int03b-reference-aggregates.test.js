import assert from 'node:assert/strict';
import {specializedRead} from '../api/_lib/specialized-read.js';
const id='11111111-1111-4111-8111-111111111111',u={product:'business',role:'reviewer',companyId:id,userId:id};
const fake=(rows,n=3,unsafe=false)=>({query:async(sql,params)=>{
 if(sql.includes('pg_class'))return {rows:[{n}]};if(sql.includes('bool_or'))return {rows:[{unsafe}]};
 assert.match(sql,/where company_id=\$1 order by id,version desc/);assert.match(sql,/active and status='Validé'/);assert.deepEqual(params,[id,50,0]);return {rows};
}});
const q=view=>({domain:'master',view});
let x=await specializedRead(fake([{unit:'U',item_count:2,identity:'NON'}]),u,q('units'));assert.deepEqual(x.rows,[{unit:'U',item_count:2,scope_status:'Unités observées — nomenclature non certifiée'}]);
x=await specializedRead(fake([{currency:'MAD',tariff_count:1}]),u,q('currencies'));assert.match(x.rows[0].scope_status,/taxes et change ND/);
for(const r of [{unit:'',item_count:1},{unit:'U',item_count:-1},{unit:'U',item_count:0}])await assert.rejects(specializedRead(fake([r]),u,q('units')),/referentiel_agrege_incoherent/);
await assert.rejects(specializedRead(fake([{currency:'EUR',tariff_count:1}]),u,q('currencies')),/referentiel_agrege_incoherent/);
await assert.rejects(specializedRead(fake([],3,true),u,q('units')),/droits_specialises_excessifs/);
await assert.rejects(specializedRead(fake([]),{...u,product:'portal'},q('units')),/lecture_specialisee_refusee/);
console.log('INT-03B unités/devises observées : versions, tenant, refus, ND OK');
