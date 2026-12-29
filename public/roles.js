// DIAVICIN matrice postes × modules — accès suggérés par poste, à valider par la société.
// Suggestion d'organisation uniquement : les permissions réelles restent côté serveur (auth/RBAC).
(function(){
const RULES=[
 [/direction générale|administrateur système|^administrateur$/i,'*'],
 [/directeur financier|trésorier/i,['finance','compta','fiscal','banque','controle','bi','direction']],
 [/contrôleur de gestion/i,['controle','finance','compta','bi','projets','chantier']],
 [/comptable/i,['compta','fiscal','banque','finance','achats']],
 [/fiscaliste/i,['fiscal','compta','finance']],
 [/auditeur/i,['controle','compta','finance','workflow','ged','qualite']],
 [/directeur commercial|commercial|crm|marketing/i,['crm','ventes','stock','portails','bi']],
 [/directeur technique|chef de projet|architecte|conducteur|chef de chantier/i,['projets','chantier','stock','achats','stocks','qualite','foncier']],
 [/qualité|hse/i,['qualite','chantier','sav','ged']],
 [/acheteur|magasinier|logistique/i,['achats','stocks','chantier','finance']],
 [/directeur rh|rh \/ paie/i,['rh','paie','ged']],
 [/juriste|foncier|notaire|actes/i,['foncier','actes','ventes','ged','syndic']],
 [/gestion locative/i,['locatif','syndic','sav','finance']],
 [/syndic/i,['syndic','locatif','sav','compta']],
 [/sav|maintenance/i,['sav','stock','qualite']],
 [/informatique/i,['admin','saas','workflow','ged','referentiels']],
 [/secrétariat|accueil/i,['crm','ged','direction','portails']],
 [/archiviste|ged/i,['ged','workflow','referentiels']],
 [/^viewer$/i,['bi','direction']],
 [/^éditeur$/i,['workflow','ged']],
 [/^contrôleur$/i,['workflow','controle','bi']],
];
function modulesFor(role,moduleIds){
  for(const [re,mods] of RULES){if(re.test(role||'')){
    return mods==='*'?[...(moduleIds||[])]:mods.filter(m=>(moduleIds||[]).includes(m));}}
  return [];
}
function matrix(roles,modules){
  const ids=(modules||[]).map(m=>m.id);
  return (roles||[]).map(role=>({role,modules:modulesFor(role,ids),
    count:modulesFor(role,ids).length,total:ids.length}));
}
const api={modulesFor,matrix};
if(typeof window!=='undefined')window.DIAVICIN_ROLES=api;
if(typeof module!=='undefined')module.exports=api;
})();
