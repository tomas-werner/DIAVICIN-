import assert from 'node:assert/strict';
import { canonicalDoi, normalizeCrossref, createCrossrefCollector } from '../api/_lib/research-collection.js';
const doi = '10.1234/fixture-a';
const payload = { status:'ok', message:{ DOI:doi.toUpperCase(), title:['Référence fictive'],
  published:{'date-parts':[[2026]]}, license:[{URL:'https://example.org/license'},{URL:'https://example.org/license'}],
  abstract:'CONTENU NON CONSERVÉ', author:[{name:'NON CONSERVÉ'}] } };
assert.equal(canonicalDoi(' https://doi.org/10.1234/FIXTURE-A '), doi);
assert.equal(canonicalDoi('https://example.org/10.1234/fixture-a'), null);
assert.equal(canonicalDoi('10.1234/x?param=1'), null);
const source = normalizeCrossref(payload, doi);
assert.equal(source.doi, doi); assert.equal(source.year, 2026);
assert.equal(source.rightsVerified, false); assert.deepEqual(source.licenseLinks,['https://example.org/license']);
assert.equal('abstract' in source,false); assert.equal('author' in source,false);
assert.equal(normalizeCrossref(payload,'10.1234/different'),null);
let calls=0;
const fetchMetadata = async (url, options) => {
  calls++; assert.equal(options.method,'GET'); assert.equal(options.redirect,'error');
  assert.match(url,/^https:\/\/api\.crossref\.org\/works\//);
  return { status:200, text:async()=>JSON.stringify(payload) };
};
const disabled = createCrossrefCollector({fetchMetadata});
assert.equal((await disabled.get(doi)).reason,'free_non_confirme');
assert.equal(calls,0);
const collector=createCrossrefCollector({fetchMetadata,freeConfirmed:true,maxRequests:1});
assert.equal((await collector.get(doi)).ok,true);
assert.equal((await collector.get(doi.toUpperCase())).cached,true);
assert.equal((await collector.get('10.1234/fixture-b')).reason,'quota_local_atteint');
assert.equal(calls,1);
for (const status of [401,403,429]) {
 let attempts=0;
 const blocked=createCrossrefCollector({freeConfirmed:true,fetchMetadata:async()=>{attempts++;return {status};}});
 assert.equal((await blocked.get(doi)).status,status);
 assert.equal((await blocked.get(doi)).reason,'collecte_suspendue');
 assert.equal(attempts,1);
}
const invalid=createCrossrefCollector({freeConfirmed:true,fetchMetadata:async()=>({status:200,text:async()=>'{bad'})});
assert.equal((await invalid.get(doi)).reason,'collecte_indisponible');
const busy=createCrossrefCollector({freeConfirmed:true,fetchMetadata});
const first=busy.get(doi);
assert.equal((await busy.get('10.1234/fixture-b')).reason,'requete_en_cours');
assert.equal((await first).ok,true);
console.log('COL-02 : DOI, métadonnées minimales, cache, budget, suspension et concurrence OK');
