import a from 'node:assert';import {p0Readiness} from '../api/_lib/p0-readiness.js';
a.equal(p0Readiness({}).ready,0);a.deepEqual(p0Readiness({DATABASE_URL:true}).gates.neon.missing,[]);
a.equal(p0Readiness({}).productionAuthorized,false);a.equal(p0Readiness({}).valuesExposed,false);
console.log('p0readiness246 OK');
