// DIAVICIN Comptabilité — auxiliaires et analytique — lot 90, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const cents=v=>v===null?0:Math.round(v*100);
const first=(r,names)=>{for(const n of names){const v=num(r[n]);if(v!==null)return v}return null};
function build(entries){
  const tiers=new Map(),axes=new Set();
  let lignes=0,sansTiers=0,sansAxe=0,debitCents=0,creditCents=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/compta|ecriture|journal|lettrage|auxiliaire|analytique|centre de cout|budget analytique/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    const debit=first(r,['Débit MAD','Debit MAD','Débit','Debit']);
    const credit=first(r,['Crédit MAD','Credit MAD','Crédit','Credit']);
    const ttc=first(r,['Montant TTC']);
    if(debit===null&&credit===null&&ttc===null)continue;
    lignes++;
    const d=Math.abs(cents(debit)),c=credit!==null?Math.abs(cents(credit)):(debit===null?Math.abs(cents(ttc)):0);
    debitCents+=d;creditCents+=c;
    const tiersNom=String(r.Tiers||r['Client / tiers']||r['Compte auxiliaire']||r.Auxiliaire||'').trim();
    if(!tiersNom)sansTiers++;
    else tiers.set(norm(tiersNom),(tiers.get(norm(tiersNom))||0)+d-c);
    const axe=String(r['Axe analytique']||r['Centre de coût']||r['Centre de cout']||r.Analytique||r['Projet / lot']||'').trim();
    if(!axe)sansAxe++;else axes.add(norm(axe));
  }
  let soldesNonNuls=0;for(const v of tiers.values())if(v!==0)soldesNonNuls++;
  return{lignes,tiers:tiers.size,axes:axes.size,sansTiers,sansAxe,soldesNonNuls,
    debitCents,creditCents,desequilibreCents:debitCents-creditCents,
    mention:'Vue locale auxiliaires/analytique sur les saisies, soldes par tiers et lignes sans axe signalées ; plan comptable serveur, posting définitif et clôture contrôlée restent à valider, zéro écriture automatique.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_AUXANALYTIC=api;if(typeof module!=='undefined')module.exports=api;})();
