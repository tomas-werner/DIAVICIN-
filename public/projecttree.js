// DIAVICIN Projets — arborescence et bloqueurs de clôture — lot 86, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const txt=v=>String(v||'').trim();
function build(entries){
  const programmes=new Set(),batiments=new Set(),etages=new Set(),lots=new Set();
  let lignes=0,orphelins=0,ouvertes=0,reservesOuvertes=0,clotures=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/projet|programme|batiment|etage|lot|phase|planning|avancement|reception|reserve|cloture/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    lignes++;
    const prog=txt(r.Programme||r.Projet||r['Nom du programme']);
    const bat=txt(r.Bâtiment||r.Batiment||r.Immeuble);
    const etage=txt(r.Étage||r.Etage||r.Niveau);
    const lot=txt(r.Lot||r['Numéro de lot']||r['Numero de lot']);
    if(prog)programmes.add(norm(prog));
    if(bat)batiments.add(norm(prog)+'|'+norm(bat));
    if(etage)etages.add(norm(prog)+'|'+norm(bat)+'|'+norm(etage));
    if(lot){lots.add(norm(prog)+'|'+norm(bat)+'|'+norm(etage)+'|'+norm(lot));if(!prog)orphelins++}
    const closed=['Validé','Clôturé'].includes(r.Statut);
    if(closed)clotures++;else ouvertes++;
    if(/reserve/.test(x)&&!closed)reservesOuvertes++;
  }
  const bloqueurs=ouvertes+reservesOuvertes+orphelins;
  return{lignes,programmes:programmes.size,batiments:batiments.size,etages:etages.size,lots:lots.size,
    orphelins,ouvertes,reservesOuvertes,clotures,bloqueurs,pretCloture:lignes>0&&bloqueurs===0,
    mention:'Arborescence locale programme/bâtiment/étage/lot sur saisies ; relations FK serveur, versions de plans et clôture transactionnelle restent à valider, aucune clôture automatique.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_PROJECTTREE=api;if(typeof module!=='undefined')module.exports=api;})();
