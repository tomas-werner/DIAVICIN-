// Plan quotidien DIAVICIN (lot 245) — routine et ordre de demain, aucune activation.
export const DAILY_ROUTINE=['verifier_pause_etat','lister_travaux','lots_restants_non_bloques','tests_scan_push_chaque_lot','deploiement_regroupe_free_si_quota','bilan_effectue_restant_demain'];
export function dailyPlan(state={}){
 if(state.paused)return{run:false,reason:'pause_ou_arret',steps:[]};
 return{run:true,steps:DAILY_ROUTINE,deploy:state.freeQuota===true?'regroupe':'reporter_fenetre_free',payment:false,productionAuthorized:false};
}
