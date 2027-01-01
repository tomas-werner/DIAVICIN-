import crypto from 'node:crypto';
// MFA TOTP RFC 6238 DIAVICIN — prêt, activation après login admin + enrôlement téléphone.
const B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32Encode(buf){let bits=0,val=0,out='';for(const b of buf){val=(val<<8)|b;bits+=8;while(bits>=5){out+=B32[(val>>>(bits-5))&31];bits-=5;}}if(bits>0)out+=B32[(val<<(5-bits))&31];return out;}
export function base32Decode(s){if(typeof s!=='string'||!s.length||s.length>128||!/^[A-Z2-7]+$/.test(s))throw Error('base32_invalide');let bits=0,val=0;const out=[];for(const c of s){val=(val<<5)|B32.indexOf(c);bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8;}}const decoded=Buffer.from(out);if(base32Encode(decoded)!==s)throw Error('base32_non_canonique');return decoded;}
export function validTotpSecret(s){try{return typeof s==='string'&&s.length>=32&&base32Decode(s).length>=20;}catch{return false;}}
export function totp(secretBase32,now=Date.now(),step=30,digits=6){
  const counter=Math.floor(now/1000/step);const msg=Buffer.alloc(8);msg.writeBigUInt64BE(BigInt(counter));
  const h=crypto.createHmac('sha1',base32Decode(secretBase32)).update(msg).digest();
  const off=h[h.length-1]&15;const code=((h[off]&127)<<24|(h[off+1]&255)<<16|(h[off+2]&255)<<8|(h[off+3]&255))%(10**digits);
  return String(code).padStart(digits,'0');
}
export function verifyTotp(secretBase32,code,now=Date.now(),window=1){
  if(!validTotpSecret(secretBase32)||typeof code!=='string'||!/^\d{6}$/.test(code)||!Number.isSafeInteger(now)||now<0||!Number.isInteger(window)||window<0||window>1)return false;
  for(let w=-window;w<=window;w++){if(now+w*30000<0)continue;const want=totp(secretBase32,now+w*30000);
    if(crypto.timingSafeEqual(Buffer.from(want),Buffer.from(String(code))))return true;}
  return false;
}
export const otpauthUrl=(secret,email)=>`otpauth://totp/DIAVICIN:${encodeURIComponent(email)}?secret=${secret}&issuer=DIAVICIN&digits=6&period=30`;
export function recoveryCodes(n=8){
  if(!Number.isInteger(n)||n<1||n>16)throw new Error('nombre_codes_secours_invalide');
  return Array.from({length:n},()=>crypto.randomBytes(16).toString('hex').toUpperCase().match(/.{1,8}/g).join('-'));
}
export function hashRecovery(code){
  const normalized=typeof code==='string'?code.toUpperCase().replace(/[\s-]/g,''):'';
  if(!/^[A-F0-9]{32}$/.test(normalized))throw new Error('code_secours_invalide');
  return crypto.createHash('sha256').update(normalized).digest('hex');
}
