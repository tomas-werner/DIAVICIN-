import assert from 'node:assert';
import {dbConfigured,buildInsertRecord,buildListRecords,withDb} from '../api/_lib/db.js';
import {cloudinaryConfigured,signUpload} from '../api/cloudinary/sign.js';
assert.equal(dbConfigured({}),false);
const ins=buildInsertRecord({companyId:'c1',module:'stock',form:'Lots',data:{Référence:'L1'},idempotencyKey:'k1'});
assert.ok(ins.text.includes('on conflict'));assert.equal(ins.values[0],'c1');
assert.ok(!ins.text.includes('L1')); // paramétré, pas d'injection
const lst=buildListRecords({companyId:'c1',limit:9999});assert.equal(lst.values[4],200);
const r=await withDb({},async()=>{});assert.equal(r.ok,false);
assert.equal(cloudinaryConfigured({}),false);
const env={CLOUDINARY_CLOUD_NAME:'demo',CLOUDINARY_API_KEY:'k',CLOUDINARY_API_SECRET:'s3cret-test'};
assert.equal(cloudinaryConfigured(env),true);
const sig=signUpload({folder:'diavicin/ged',timestamp:1700000000},env);
assert.match(sig,/^[a-f0-9]{40}$/);assert.ok(!sig.includes('s3cret'));
console.log('DIAVICIN intégrations Neon/Cloudinary prêtes OK (fail-closed sans clés)');
