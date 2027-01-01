import assert from 'node:assert/strict';
import fs from 'node:fs';

const sql=fs.readFileSync(new URL('../db/fin01-posting-runtime-preview.sql',import.meta.url),'utf8');
for(const table of ['finance_periods','finance_accounts','finance_journals','finance_proposals','finance_postings','finance_lines']){
 assert(sql.includes(`'${table}'`),`RLS prerequis ${table}`);
}
assert.match(sql,/relrowsecurity and relforcerowsecurity/);
assert.match(sql,/grant select on public\.finance_periods/);
assert.match(sql,/grant insert on public\.finance_proposals,public\.finance_postings,public\.finance_lines to diavicin_app/);
assert.match(sql,/revoke update,delete,truncate,references,trigger[\s\S]*from diavicin_app/);
console.log('FIN01 migration runtime : prérequis RLS et privilèges minimaux vérifiés');
