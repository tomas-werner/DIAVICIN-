import assert from 'node:assert/strict';
import fs from 'node:fs';
import {RECORD_FORMS} from '../api/_lib/record-catalog.js';
import {specializedModules} from '../api/_lib/record-contract.js';
import {specializedReader,specializedRead} from '../api/_lib/specialized-read.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,product:'business',role:'admin'};
assert(specializedReader(u,'admin'));assert(!specializedReader({...u,role:'reviewer'},'admin'));assert(!specializedReader({...u,product:'saas'},'admin'));assert(!specializedReader({...u,product:'portal'},'workflow'));
function fake(n,rows){const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return{rows:sql.includes('pg_class')?[{n}]:sql.includes('bool_or')?[{unsafe:false}]:rows};}};}
let f=fake(2,[{role:'admin',member_count:1,email:'NON EXPOSE'}]);let x=await specializedRead(f,u,{domain:'admin',view:'members'});assert.equal(x.rows[0].member_count,1);assert(!Object.hasOwn(x.rows[0],'email'));assert.deepEqual(f.calls[2][1],[id,50,0,['admin','reviewer','editor','viewer']]);assert.match(f.calls[2][0],/where company_id=\$1/);
f=fake(2,[]);await specializedRead(f,u,{domain:'admin',view:'company'});assert.match(f.calls[2][0],/where id=\$1/);
f=fake(1,[{module:'crm',form:'Prospects',pending_count:3,data:{secret:'NON EXPOSE'}}]);x=await specializedRead(f,u,{domain:'workflow',view:'approvals'});assert.deepEqual(x.rows,[{module:'crm',form:'Prospects',pending_count:3}]);assert.match(f.calls[1][0],/INSERT WITH GRANT OPTION/);assert.match(f.calls[2][0],/r.company_id=\$1 and r.status='En attente validation'/);const contracts=JSON.parse(f.calls[2][1][3]);assert.equal(contracts.length,119);assert(!contracts.some(r=>['rh','paie','admin','compta'].includes(r.module)));
await assert.rejects(specializedRead(fake(1,[{module:'rh',form:'Employés',pending_count:1}]),u,{domain:'workflow',view:'approvals'}),/file_workflow_incoherente/);
const matrix=fs.readFileSync(new URL('../docs/INT-SPECIALISES-54.md',import.meta.url),'utf8');
for(const m of specializedModules())for(const form of RECORD_FORMS[m])assert(matrix.includes('| '+m+' | '+form+' |'));
const counts=['Consultation partielle','Habilitations seules','Non raccordé UI/API spécialisée'].map(s=>matrix.split(' | '+s+' |').length-1);assert.equal(counts.reduce((a,b)=>a+b,0),54);assert(matrix.includes(counts[0]+' consultations partielles, '+counts[1]+' habilitations seules, '+counts[2]+' non raccordés'));
console.log('INT-07A rôle, tenant et file générique : agrégats, séparation produits, aucun acte admin OK');
