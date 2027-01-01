import assert from 'node:assert/strict';
import {base32Encode,base32Decode,validTotpSecret,verifyTotp,totp} from '../api/_lib/mfa.js';
import {validateUpload,GED_MAX_BYTES,prepareUploadIntent} from '../api/_lib/cloudinary-policy.js';
const secret=base32Encode(Buffer.alloc(20,7)),code=totp(secret,90000);
assert(validTotpSecret(secret));assert(verifyTotp(secret,code,90000));
for(const bad of ['',secret+'!',secret.toLowerCase(),secret+'B','A'.repeat(31),'A'.repeat(129)]){assert(!validTotpSecret(bad));assert(!verifyTotp(bad,code,90000))}
assert.throws(()=>base32Decode('AB'),/base32_non_canonique/);
assert.equal(verifyTotp(secret,code,90000,2),false);
assert.equal(verifyTotp(secret,code,-1),false);
const fixture={filename:'test-fictif.pdf',sizeBytes:10485760,sha256:'a'.repeat(64)};
assert.equal(GED_MAX_BYTES,10485760);assert(validateUpload(fixture).allowed);
assert.equal(validateUpload({...fixture,sizeBytes:10485761}).reason,'taille_refusee');
const id='11111111-1111-4111-8111-111111111111';
const intent=prepareUploadIntent({...fixture,module:'ged',user:{companyId:id,userId:id,product:'business'},preset:'TEST_FICTIF'});
assert(intent.allowed);assert.equal(intent.params.type,'authenticated');assert.equal(intent.params.overwrite,'false');assert.equal(intent.signatureIssued,false);assert.equal(intent.quarantine,true);
console.log('INT-SEC-02 : limite Free réelle, intention non signée et MFA Base32 canonique OK');
