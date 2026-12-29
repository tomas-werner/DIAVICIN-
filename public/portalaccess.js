// DIAVICIN Portails externes — jetons en empreinte seulement, consentement révocable, cloisonnement dossier.
(function(){
async function hashToken(token){if(typeof crypto!=='undefined'&&crypto.subtle){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(token)));
 return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
 const c=require('crypto');return c.createHash('sha256').update(String(token)).digest('hex')}
function canAccess(grant,dossier,now){if(!grant||grant.revoked)return false;if(grant.dossier!==dossier)return false;
 if(grant.expiresAt&&new Date(grant.expiresAt)<(now||new Date()))return false;return !!grant.consent}
function build(entries){let portails=0,demandes=0,consentements=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(/portail/.test(s))portails++;if(/demande externe/.test(s))demandes++;
 if(/consentement/.test(s)&&['Validé','Clôturé'].includes(r.Statut))consentements++}
return{portails,demandes,consentements}}
const api={build,hashToken,canAccess};if(typeof window!=='undefined')window.DIAVICIN_PORTALACCESS=api;if(typeof module!=='undefined')module.exports=api;})();
