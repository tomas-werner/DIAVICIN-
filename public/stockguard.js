// DIAVICIN anti double-vente — conflits de réservation/option/VEFA sur un même lot.
// Lecture seule sur les saisies locales : signale, ne bloque ni ne modifie rien.
(function(){
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase().replace(/\s+/g,' ');
const ACTIVE=new Set(['Brouillon','En cours','En attente validation','Validé']);
const RELEVANT=/réservation|reservation|option|vefa|contrat de réservation|disponibilit/i;
function lotKey(r){
  const lot=norm(r.Lot||r['Lot / unité']||r['Référence lot']);
  const tf=norm(r['Titre foncier']||r.TF);
  if(lot)return 'LOT:'+lot+(tf?'|TF:'+tf:'');
  if(tf)return 'TF:'+tf;
  return '';
}
function build(entries){
  const groups=new Map();let scanned=0,ignoredNoKey=0;
  for(const e of entries||[]){
    const r=e.record||{};
    if(!RELEVANT.test((e.form||'')+' '+(e.module||'')))continue;
    if(!ACTIVE.has(r.Statut||'Brouillon'))continue;
    scanned++;
    const key=lotKey(r);
    if(!key){ignoredNoKey++;continue;}
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({reference:r.Référence||'',libelle:r.Libellé||'',statut:r.Statut||'Brouillon',
      module:e.module||'',form:e.form||'',acquereur:r.Acquéreur||r.Client||'',echeance:r.Échéance||''});
  }
  const conflicts=[...groups.entries()]
    .filter(([,rows])=>new Set(rows.map(x=>norm(x.reference))).size>1)
    .map(([key,rows])=>({key,rows:rows.sort((a,b)=>String(a.echeance).localeCompare(String(b.echeance)))}))
    .sort((a,b)=>b.rows.length-a.rows.length||a.key.localeCompare(b.key));
  return{conflicts,conflictCount:conflicts.length,scanned,ignoredNoKey,keys:groups.size};
}
const api={build,lotKey,norm};
if(typeof window!=='undefined')window.DIAVICIN_STOCKGUARD=api;
if(typeof module!=='undefined')module.exports=api;
})();
