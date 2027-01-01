import assert from 'node:assert/strict';
import fs from 'node:fs';
import {financeRead} from '../api/_lib/finance-read.js';
const id='11111111-1111-4111-8111-111111111111',u={companyId:id,userId:id,role:'reviewer',product:'business'},period='TEST',q={view:'lettering',period};
const row={posting_id:id,line_no:1,entry_date:'2026-01-01',journal_code:'TEST',account_code:'TEST',currency:'MAD',debit_cents:'900719925474099300',credit_cents:'0',reversal:false,identity:'NE PAS EXPOSER'};
function fake({rows=[row],n=5,unsafe=false,exists=true}={}){
 const calls=[];return{calls,query:async(sql,params)=>{calls.push([sql,params]);return {rows:sql.includes('pg_class')?[{n}]:sql.includes('bool_or')?[{unsafe}]:sql.startsWith('select code,status')?(exists?[{code:period,status:'Ouverte'}]:[]):rows}}};
}
const f=fake(),x=await financeRead(f,u,q);
assert.equal(x.rows[0].debit_cents,row.debit_cents);assert(!('identity' in x.rows[0]));assert.equal(x.letteringPerformed,false);assert.equal(x.postingPerformed,false);assert.match(x.rows[0].lettering_status,/ND/);
assert.deepEqual(f.calls[3][1],[id,50,0,period]);assert.match(f.calls[3][0],/p.company_id=\$1 and p.period_code=\$4/);assert.match(f.calls[3][0],/l.company_id=p.company_id/);
for(const user of [{...u,role:'viewer'},{...u,product:'portal'}])await assert.rejects(financeRead(fake(),user,q),/lecture_finance_refusee/);
await assert.rejects(financeRead(fake(),u,{view:'lettering'}),/periode_finance_invalide/);
await assert.rejects(financeRead(fake({exists:false}),u,q),/periode_finance_introuvable/);
await assert.rejects(financeRead(fake({n:4}),u,q),/rls_finance_non_prouvee/);
await assert.rejects(financeRead(fake({unsafe:true}),u,q),/droits_finance_excessifs/);
for(const r of [{...row,credit_cents:'1'},{...row,debit_cents:'0'},{...row,debit_cents:'-1'},{...row,currency:'EUR'}])await assert.rejects(financeRead(fake({rows:[r]}),u,q),/lignes_lettrage_incoherentes/);
assert.deepEqual((await financeRead(fake({rows:[]}),u,q)).rows,[]);
const panel=fs.readFileSync(new URL('../public/finance-read-panel.js',import.meta.url),'utf8');assert.match(panel,/'Lettrage':\['lettering'/);assert.match(panel,/letteringPerformed!==false/);
console.log('INT-02C lettrage : lecture période tenant, précision, refus, ND, aucun lettrage automatique OK');
