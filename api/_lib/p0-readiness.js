// Noms seuls. Présence de configuration != preuve. Aucun interrupteur de GO.
export const P0_GATES={
 neon:['DATABASE_URL'],
 admin:['DIAVICIN_ADMIN_EMAIL','DIAVICIN_ADMIN_PASSWORD_HASH','DIAVICIN_SESSION_SECRET'],
 cloudinary:['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'],
 mfa:['DIAVICIN_ADMIN_TOTP_SECRET'],
 tenant:['DIAVICIN_COMPANY_ID','DIAVICIN_ADMIN_USER_ID']
};
export function p0Readiness(present={}){
 const gates={};let configured=0;
 for(const[g,names]of Object.entries(P0_GATES)){const missing=names.filter(n=>present[n]!==true);gates[g]={ready:false,configured:missing.length===0,missing};if(!missing.length)configured++;}
 return{gates,ready:0,configured,total:Object.keys(P0_GATES).length,productionAuthorized:false,valuesExposed:false};
}
