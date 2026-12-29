// DIAVICIN RH — dossier employé et organigramme — lot 92, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function build(entries,today){
  const now=today||new Date().toISOString().slice(0,10);
  const soon=new Date(new Date(now).getTime()+30*864e5).toISOString().slice(0,10);
  const managers=new Set(),postes=new Set();
  let effectif=0,sansManager=0,incomplets=0,contratsEcheance=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/^rh|employe|contrat|recrutement|evaluation|formation|paie/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    const nom=String(r.Employé||r.Employe||r.Nom||r.Libellé||'').trim();
    if(!nom&&!/employe/.test(x))continue;
    effectif++;
    const manager=String(r.Manager||r['Responsable hiérarchique']||r['Responsable hierarchique']||'').trim();
    const poste=String(r.Poste||r.Fonction||'').trim();
    if(poste)postes.add(norm(poste));
    if(manager)managers.add(norm(manager));
    else if(!/direction|directeur general|gerant/.test(norm(poste)))sansManager++;
    const pieces=norm(r.Pièces||r.Pieces||r['Document joint']||r.Dossier||'');
    if(!pieces||/manquant|incomplet|absent/.test(pieces))incomplets++;
    const fin=String(r['Fin de contrat']||r.Échéance||'').slice(0,10);
    if(fin&&fin>=now&&fin<=soon)contratsEcheance++;
  }
  return{effectif,managers:managers.size,postes:postes.size,sansManager,incomplets,contratsEcheance,
    mention:'Vue locale dossier employé/organigramme sur les saisies, sans manager et dossiers incomplets signalés ; dossier personnel GED serveur, signatures et organigramme visuel restent à valider, aucune donnée personnelle inventée.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_HRDOSSIER=api;if(typeof module!=='undefined')module.exports=api;})();
