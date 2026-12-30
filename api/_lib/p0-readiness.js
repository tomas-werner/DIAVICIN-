// Préparation portes P0 DIAVICIN (lot 246) — noms seuls, aucune valeur lue/affichée.
export const P0_GATES={
 neon:['DATABASE_URL'],
 admin:['DIAVICIN_ADMIN_EMAIL','DIAVICIN_ADMIN_PASSWORD_HASH','DIAVICIN_SESSION_SECRET'],
 cloudinary:['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET']};
export function p0Readiness(present={}){
 const gates={};let ready=0;
 for(const[g,names]of Object.entries(P0_GATES)){const missing=names.filter(n=>present[n]!==true);gates[g]={ready:missing.length===0,missing};if(!missing.length)ready++;}
 return{gates,ready,total:Object.keys(P0_GATES).length,productionAuthorized:false,valuesExposed:false};
}
