import assert from 'node:assert/strict';
import {id,actor,scoped} from './preview.mjs';
import {financeRead} from '../../api/_lib/finance-read.js';

// Démonstration isolée, exclusivement sur un cluster neuf créé par le test.
// Le rôle NOLOGIN n’est jamais attribué à l’application.
export async function proveLedger(owner,app){
  const u=actor(11),company=u.companyId,proposer=id(12),author=id(14),source=id(91);
  await owner.query(`create role fixture_writer nologin nosuperuser nobypassrls;
    grant usage on schema public to fixture_writer;
    grant select on finance_proposals,finance_accounts,finance_journals,finance_periods,
       records,finance_postings,finance_lines to fixture_writer;
    grant update(id) on finance_proposals,finance_postings,records to fixture_writer;
    grant update(code) on finance_periods to fixture_writer;
    grant insert on finance_postings,finance_lines to fixture_writer`);
  await owner.query("insert into records(id,company_id,module,form,status,created_by) values($1,$2,'finance','Encaissements','Validé',$3)",[source,company,author]);
  await owner.query("insert into finance_periods values($1,'FICTIF','2027-01-01','2027-12-31','Ouverte')",[company]);
  await owner.query("insert into finance_accounts values($1,'FICTIF-A','FICTIF',true,true),($1,'FICTIF-B','FICTIF',true,true)",[company]);
  await owner.query("insert into finance_journals values($1,'FICTIF','FICTIF',true)",[company]);
  async function post(reverse,amount){
    const proposal=id(reverse?95:92),posting=id(reverse?96:93);
    const lines=reverse?[['FICTIF-A',0,100],['FICTIF-B',amount,0]]:[['FICTIF-A',100,0],['FICTIF-B',0,amount]];
    await owner.query('begin');
    try{
      await owner.query("select set_config('app.company_id',$1,true),set_config('app.user_id',$2,true)",[company,u.userId]);
      await owner.query(`insert into finance_proposals(id,company_id,source_id,source_version,source_creator,proposer,period_code,journal_code,
        entry_date,proposal_hash,source_key,payload) values($1,$2,$3,1,$4,$5,'FICTIF','FICTIF','2027-01-02',
        encode(sha256(convert_to($6::text,'UTF8')),'hex'),encode(sha256(convert_to($1::uuid::text,'UTF8')),'hex'),$6::text::jsonb)`,
        [proposal,company,source,author,proposer,JSON.stringify({lines})]);
      await owner.query('set local role fixture_writer');
      await owner.query(`insert into finance_postings(id,company_id,proposal_id,source_id,source_version,period_code,
         journal_code,entry_date,source_creator,proposer,approver,source_key,reversal_of,currency,line_count)
         select $1,company_id,id,source_id,source_version,period_code,journal_code,entry_date,source_creator,
           proposer,$2,source_key,$3,'MAD',2 from finance_proposals where id=$4`,[posting,u.userId,reverse?id(93):null,proposal]);
      for(const [i,line] of lines.entries())await owner.query('insert into finance_lines values($1,$2,$3,$4,$5,$6)',[company,posting,i+1,...line]);
      await owner.query('commit');
    }catch(e){await owner.query('rollback');throw e}
  }
  await assert.rejects(post(false,99),e=>e.code==='23514'&&e.message==='journal_desequilibre');
  await post(false,100);
  const balance=()=>scoped(app,u,c=>financeRead(c,u,{view:'balance',period:'FICTIF'}));
  assert.equal((await balance()).totals.debitCents,'100');
  await assert.rejects(post(true,99),e=>e.code==='23514'&&e.message==='contrepassation_montants_invalides');
  await post(true,100);
  const r=await balance();
  assert.equal(r.totals.debitCents,'200');assert.equal(r.totals.creditCents,'200');
  assert.equal(r.rows.length,2);assert(r.rows.every(row=>row.balance_cents==='0'));
  assert.equal((await scoped(app,actor(21),c=>financeRead(c,actor(21),{view:'entries'}))).rows.length,0);
}
