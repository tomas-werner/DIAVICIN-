// DIAVICIN Qualité HSE — actions correctives et permis — lot 84, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const day=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):null};
function build(entries,today){
  const now=day(today)||Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),new Date().getUTCDate());
  let actions=0,ouvertes=0,enRetard=0,critiques=0,sansResponsable=0,permis=0,permisExpires=0,accidents=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/qualite|securite|environnement|non-conform|audit|accident|incident|permis de travail|hse/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    actions++;
    const closed=['Validé','Clôturé'].includes(r.Statut)||Boolean(r['Date clôture']||r['Date cloture']);
    if(!closed)ouvertes++;
    const due=day(r.Échéance||r.Echeance||r['Date limite']);
    if(!closed&&due!==null&&due<now)enRetard++;
    if(/critique|majeure/.test(norm(r.Gravité||r.Priorité)))critiques++;
    if(!String(r.Responsable||'').trim())sansResponsable++;
    if(/permis de travail/.test(x)){permis++;if(!closed&&due!==null&&due<now)permisExpires++}
    if(/accident|incident/.test(x))accidents++;
  }
  return{actions,ouvertes,enRetard,critiques,sansResponsable,permis,permisExpires,accidents,
    mention:'Suivi HSE local sur saisies ; plans d’actions signés, registres réglementaires, permis signés et indicateurs accidents serveur restent à valider.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_HSEACTIONS=api;if(typeof module!=='undefined')module.exports=api;})();
