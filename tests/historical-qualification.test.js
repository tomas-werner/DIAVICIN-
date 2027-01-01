import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {qualifyHistorical,qualificationMarkdown} from '../tools/historical-qualification.mjs';
const rows=qualifyHistorical();
assert.equal(rows.length,115);
assert.equal(rows.reduce((n,r)=>n+r.fields,0),1645);
assert.equal(readFileSync(new URL('../docs/INT-HISTORIQUES-115.md',import.meta.url),'utf8'),qualificationMarkdown(rows));
console.log('INT-HIST-01: 115 formulaires, 1645 champs et matrice ordinale vérifiés');
