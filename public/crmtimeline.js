// DIAVICIN CRM — timeline, affectation, consentements — lot 87, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const day=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):null};
function build(entries,today){
  const now=day(today)||Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),new Date().getUTCDate());
  const dossiers=new Set();let lignes=0,activites=0,relancesRetard=0,sansResponsable=0,consentementsManquants=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/crm|commercial|prospect|client|visite|devis|reservation|reclamation|activite|relance/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    lignes++;
    const who=String(r.Prospect||r.Client||r.Acquéreur||r['Client / tiers']||r.Référence||'').trim();
    if(who)dossiers.add(norm(who));
    if(/activite|visite|appel|relance|reunion/.test(x)||String(r.Activité||r.Activite||'').trim())activites++;
    const due=day(r.Échéance||r.Echeance||r['Date relance']||r['Prochaine action']);
    const closed=['Validé','Clôturé'].includes(r.Statut);
    if(!closed&&due!==null&&due<now)relancesRetard++;
    if(!String(r.Responsable||r.Commercial||r['Affecté à']||'').trim())sansResponsable++;
    const consent=norm(r.Consentement||r['Consentement CNDP']||'');
    if(!/oui|accorde|accepte|valide/.test(consent))consentementsManquants++;
  }
  return{lignes,dossiers:dossiers.size,activites,relancesRetard,sansResponsable,consentementsManquants,
    mention:'Timeline locale CRM sur saisies ; affectation serveur, portail acquéreur réel et notifications après consentement restent à valider, aucun envoi automatique.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_CRMTIMELINE=api;if(typeof module!=='undefined')module.exports=api;})();
