import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {historicalReviewReport} from '../tools/historical-review-candidates.mjs';
const r=historicalReviewReport();
assert.equal(r.forms,115);assert.equal(r.fields,1645);assert.equal(r.sourceGaps,9);
assert.equal(JSON.stringify(r),JSON.stringify(JSON.parse(readFileSync(new URL('../docs/HIST04-CANDIDATS.json',import.meta.url),'utf8'))));
assert.equal(r.candidateForms,11);
assert.equal(r.remainingHumanDecisions,115);assert.equal(r.writes,0);assert.equal(r.executionAuthorized,false);
assert.equal(new Set(r.rows.map(x=>x.id)).size,115);
for(const f of r.rows){assert(f.humanDecisionRequired&&!f.executionAuthorized);if(f.sourceGap){assert.equal(f.candidates.length,0);assert.equal(f.recommendation,'source_manquante')}for(const c of f.candidates){assert(c.target.startsWith('native:'));assert.equal(new Set(c.links.map(x=>x.ordinal)).size,c.links.length);assert.equal(new Set(c.links.map(x=>x.targetOrdinal)).size,c.links.length)}}
console.log('HIST04 recommandations et lacunes ordinales pour 115 formulaires, aucune décision métier inventée');
