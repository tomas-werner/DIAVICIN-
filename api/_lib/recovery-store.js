import crypto from 'node:crypto';
import {hashRecovery} from './mfa.js';
import {registerSession} from './session-store.js';
import {validUuid} from './auth.js';
import {DbError} from './db.js';

const EVENTS=new Set(['mfa.recovery.codes_issued','mfa.recovery.used','mfa.recovery.denied']);
const fail=(code,status=400)=>{throw new DbError(code,status);};

export function recoveryIdentityHash(email,secret){
  const normalized=typeof email==='string'?email.trim().toLowerCase():'';
  if(!normalized||normalized.length>254||typeof secret!=='string'||Buffer.byteLength(secret)<32)fail('identite_recuperation_invalide');
  return crypto.createHmac('sha256',secret).update(normalized).digest('hex');
}

export async function admitRecoveryAttempt(client,identityHash){
  if(typeof identityHash!=='string'||!/^[a-f0-9]{64}$/.test(identityHash))fail('identite_recuperation_invalide');
  await client.query("delete from public.auth_recovery_attempts where window_start<clock_timestamp()-interval '24 hours' and identity_hash<>$1",[identityHash]);
  const r=await client.query(`insert into public.auth_recovery_attempts(identity_hash,window_start,attempts)
    values($1,clock_timestamp(),1)
    on conflict(identity_hash) do update set
      window_start=case when auth_recovery_attempts.window_start<=clock_timestamp()-interval '15 minutes' then clock_timestamp() else auth_recovery_attempts.window_start end,
      attempts=case when auth_recovery_attempts.window_start<=clock_timestamp()-interval '15 minutes' then 1 else auth_recovery_attempts.attempts+1 end
    where auth_recovery_attempts.window_start<=clock_timestamp()-interval '15 minutes' or auth_recovery_attempts.attempts<8
    returning attempts`,[identityHash]);
  return r.rows.length===1;
}

export async function recordRecoveryEvent(client,user,event){
  if(!validUuid(user?.companyId)||!validUuid(user?.userId)||!EVENTS.has(event))fail('evenement_securite_invalide',403);
  await client.query('insert into public.auth_security_events(company_id,user_id,event_type) values($1,$2,$3)',[user.companyId,user.userId,event]);
  return true;
}

export async function replaceRecoveryCodes(client,user,codes){
  if(!Array.isArray(codes)||codes.length!==8||new Set(codes).size!==8)fail('codes_secours_invalides');
  const hashes=codes.map(code=>hashRecovery(code));
  await client.query(`update public.auth_recovery_codes set revoked_at=clock_timestamp()
    where company_id=$1 and user_id=$2 and consumed_at is null and revoked_at is null`,[user.companyId,user.userId]);
  for(const hash of hashes)await client.query('insert into public.auth_recovery_codes(company_id,user_id,code_hash) values($1,$2,$3)',[user.companyId,user.userId,hash]);
  await recordRecoveryEvent(client,user,'mfa.recovery.codes_issued');
  return {issued:codes.length};
}

// Même ordre de verrouillage pour le renouvellement et la récupération.
export async function lockRecovery(client,user){
  await client.query("select pg_advisory_xact_lock(hashtextextended($1,0))",['recovery|'+user.companyId+'|'+user.userId]);
}

export async function recoverSession(client,user,payload,code){
  if(!validUuid(user?.companyId)||!validUuid(user?.userId)||!payload?.jti)fail('identite_recuperation_invalide',401);
  await lockRecovery(client,user);
  let codeHash;
  try{codeHash=hashRecovery(code);}catch{await recordRecoveryEvent(client,user,'mfa.recovery.denied');return false;}
  const consumed=await client.query(`update public.auth_recovery_codes set consumed_at=clock_timestamp()
    where company_id=$1 and user_id=$2 and code_hash=$3 and consumed_at is null and revoked_at is null
    returning code_hash`,[user.companyId,user.userId,codeHash]);
  if(consumed.rows.length!==1){await recordRecoveryEvent(client,user,'mfa.recovery.denied');return false;}
  await client.query(`update public.auth_sessions set revoked_at=greatest(issued_at,clock_timestamp())
    where company_id=$1 and user_id=$2 and revoked_at is null`,[user.companyId,user.userId]);
  await registerSession(client,user,payload);
  await recordRecoveryEvent(client,user,'mfa.recovery.used');
  return true;
}
