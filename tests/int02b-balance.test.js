import assert from 'node:assert/strict';
import {financeRead} from '../api/_lib/finance-read.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,product:'business',role:'reviewer'},period='TEST-2026';
function fake({rows=[{code:'TEST-A',label:'Compte fictif',debit_cents:'900719925474099300',credit_cents:'1',balance_cents:'900719925474099299',account_count:2,total_debit:'900719925474099301',total_credit:'900719925474099301'}],exists=true}={}){const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return{rows:sql.includes('pg_class')?[{n:5}]:sql.includes('bool_or')?[{unsafe:false}]:sql.startsWith('select code,status')?(exists?[{code:period,status:'Ouverte'}]:[]):rows};}};}
let f=fake();const x=await financeRead(f,u,{view:'balance',period,offset:'50'});assert.equal(x.totals.debitCents,'900719925474099301');assert.equal(x.rows[0].balance_cents,'900719925474099299');assert.equal(x.statementsCertified,false);assert.deepEqual(f.calls[3][1],[id,50,50,period]);assert.match(f.calls[3][0],/p.company_id=\$1 and p.period_code=\$4/);assert.match(f.calls[3][0],/l.company_id=p.company_id/);
f=fake({rows:[{code:null,account_count:0,total_debit:null,total_credit:null}]});let empty=await financeRead(f,u,{view:'balance',period});assert.equal(empty.rows.length,0);assert.equal(empty.totals.debitCents,null);
await assert.rejects(financeRead(fake({exists:false}),u,{view:'balance',period}),/periode_finance_introuvable/);
await assert.rejects(financeRead(fake({rows:[{code:null,account_count:1,total_debit:'2',total_credit:'1'}]}),u,{view:'balance',period}),/balance_incoherente/);
f=fake();await assert.rejects(financeRead(f,u,{view:'balance',period:['TEST']}),/periode_finance_invalide/);assert.equal(f.calls.length,0);
console.log('INT-02B balance : centimes exacts, période, ND, agrégats globaux et tenant OK');
