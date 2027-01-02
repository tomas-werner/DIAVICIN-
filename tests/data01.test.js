import assert from 'node:assert/strict';
import {actor,fixture} from './helpers/preview.mjs';
import {financeRead,financeViews} from '../api/_lib/finance-read.js';
await fixture(async(db,as)=>{
 const u=actor(11);
 await db.query("insert into finance_periods values($1,'FICTIF','2027-01-01','2027-12-31','Ouverte')",[u.companyId]);
 for(const view of financeViews()){
   const query={view,...(['balance','lettering'].includes(view)?{period:'FICTIF'}:{})};
   const r=await as(u,c=>financeRead(c,u,query));
   assert.equal(r.rows.length,view==='periods'?1:0);assert(r.readOnly);
 }
 const rights=await as(u,c=>c.query(`select has_any_column_privilege('finance_postings','INSERT,UPDATE') as write,
  has_column_privilege('finance_postings','approver','SELECT') as identity,
  has_any_column_privilege('finance_proposals','SELECT') as payload`));
 assert.deepEqual(rights.rows[0],{write:false,identity:false,payload:false});
});
console.log('DATA01 — six lectures comptables avec toutes les migrations, aucun INSERT ou auteur exposé');
