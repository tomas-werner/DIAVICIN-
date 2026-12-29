// DIAVICIN Fiscalité — déclarations préparées — lot 91, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const cents=v=>v===null?0:Math.round(v*100);
const first=(r,names)=>{for(const n of names){const v=num(r[n]);if(v!==null)return v}return null};
function build(entries,today){
  const now=today||new Date().toISOString().slice(0,10);
  let declarations=0,pretes=0,deposees=0,enRetard=0,piecesManquantes=0,estimeCents=0;
  const types=new Set();
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/fiscal|declaration|tva|is \/ ir|taxe|echeancier fiscal/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    declarations++;
    const type=String(r.Type||r['Type de déclaration']||e.form||'').trim();if(type)types.add(norm(type));
    const statut=norm(r['Statut préparation']||r.Statut||'');
    const deposee=/depose|valide|cloture|paye/.test(statut);
    if(deposee)deposees++;
    else if(/pret|prepar|attente validation/.test(statut))pretes++;
    const echeance=String(r.Échéance||r['Date limite']||'').slice(0,10);
    if(!deposee&&echeance&&echeance<now)enRetard++;
    const pieces=norm(r.Pièces||r.Pieces||r['Document joint']||'');
    if(!deposee&&(!pieces||/manquant|absent|a fournir/.test(pieces)))piecesManquantes++;
    estimeCents+=cents(first(r,['Montant estimé MAD','Montant estimé','Montant MAD','Montant TTC']));
  }
  return{declarations,types:types.size,pretes,deposees,enRetard,piecesManquantes,estimeCents,
    mention:'Préparation locale des déclarations saisies, prêtes à valider et retards signalés ; formats officiels de dépôt, signature et accusés serveur restent à valider, aucun dépôt automatique, aucun taux réglementaire inventé.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_TAXRETURNS=api;if(typeof module!=='undefined')module.exports=api;})();
