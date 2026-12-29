import assert from 'node:assert';
import {base32Encode,base32Decode,totp,verifyTotp,recoveryCodes,hashRecovery,otpauthUrl} from '../api/_lib/mfa.js';
// Vecteur RFC 6238 : secret ASCII "12345678901234567890", T=59s -> 94287082 (8 chiffres), 287082 (6)
const secret=base32Encode(Buffer.from('12345678901234567890'));
assert.equal(base32Decode(secret).toString(),'12345678901234567890');
assert.equal(totp(secret,59000,30,8),'94287082');
assert.equal(totp(secret,59000),'287082');
assert.equal(verifyTotp(secret,'287082',59000),true);
assert.equal(verifyTotp(secret,'000000',59000),false);
assert.equal(verifyTotp(secret,'abc',59000),false);
const codes=recoveryCodes();assert.equal(codes.length,8);assert.equal(new Set(codes).size,8);
assert.match(hashRecovery(codes[0]),/^[a-f0-9]{64}$/);
assert.ok(otpauthUrl(secret,'a@b.ma').startsWith('otpauth://totp/DIAVICIN:'));
console.log('DIAVICIN MFA TOTP OK (vecteur RFC 6238)');
