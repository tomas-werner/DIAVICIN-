// Politique session/MFA DIAVICIN (lot 237) — préparée, fail-closed, aucun secret.
// Activation réelle seulement après admin/session en saisie sécurisée + téléphone.
export const SESSION_MAX_AGE_MS=8*3600*1000;
export function evaluateSession(payload,{now=Date.now(),revokedBefore=0,requiredProduct=null}={}){
  const deny=reason=>({valid:false,reason,writePerformed:false});
  if(!payload||!payload.sub||!payload.role)return deny('session_invalide');
  if(!Number.isFinite(payload.exp)||payload.exp<=now)return deny('session_expiree');
  if(requiredProduct&&(payload.product||'business')!==requiredProduct)return deny('produit_refuse');
  if(!Number.isFinite(payload.iat)||payload.iat>now||payload.exp<=payload.iat||payload.exp-payload.iat>SESSION_MAX_AGE_MS)return deny('session_trop_longue');
  if(revokedBefore&&(!Number.isFinite(payload.iat)||payload.iat<revokedBefore))return deny('session_revoquee');
  return {valid:true,reason:'session_valide',writePerformed:false};
}
export function mfaEnrollment(state='not_started',event={},actor={}){
  const deny=reason=>({state,changed:false,reason,writePerformed:false});
  if(event.type==='begin'){
    if(state!=='not_started')return deny('enrolement_deja_commence');
    if(actor.role!=='admin')return deny('admin_requis');
    return {state:'pending',changed:true,reason:'enrolement_a_verifier_sur_telephone',writePerformed:false};
  }
  if(event.type==='confirm'){
    if(state!=='pending')return deny('enrolement_non_commence');
    if(!event.codeVerified)return deny('code_totp_non_verifie');
    if(!event.recoveryCodesHashed)return deny('codes_secours_non_haches');
    return {state:'enrolled',changed:true,reason:'mfa_enrolee_a_prouver_en_login_reel',writePerformed:false};
  }
  if(event.type==='disable'){
    if(actor.role!=='admin'||!String(event.reason||'').trim())return deny('desactivation_refusee');
    return {state:'not_started',changed:true,reason:'mfa_desactivee_motif_trace',writePerformed:false};
  }
  return deny('evenement_inconnu');
}
