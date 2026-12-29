// DIAVICIN Finance — prévisionnel vs réalisé — lot 89, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const cents=v=>v===null?0:Math.round(v*100);
const first=(r,names)=>{for(const n of names){const v=num(r[n]);if(v!==null)return v}return null};
function build(entries){
  let lignes=0,prevuCents=0,realiseCents=0,depassees=0,incompletes=0;
  const periodes=new Set();
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/finance|budget|prevision|tresorerie|bi|controle|budgets vs reel/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    const prevu=first(r,['Prévisionnel MAD','Prévisionnel','Budget MAD','Budget','Prévu MAD','Prévu']);
    const realise=first(r,['Réalisé MAD','Réalisé','Réel MAD','Réel','Montant TTC']);
    if(prevu===null&&realise===null)continue;
    if(prevu===null||realise===null){incompletes++;continue}
    lignes++;
    const p=cents(prevu),a=cents(realise);prevuCents+=p;realiseCents+=a;
    const periode=String(r.Période||r.Periode||r.Date||'').slice(0,7);if(periode)periodes.add(periode);
    const sens=norm(r.Sens||r.Type||r.Libellé||'');
    const sortie=/sortie|decaissement|charge|depense|paiement/.test(sens);
    const ecart=a-p;
    const defavorable=sortie?ecart>0:ecart<0;
    if(p!==0&&defavorable&&Math.abs(ecart)>Math.abs(p)*0.10)depassees++;
  }
  return{lignes,periodes:periodes.size,prevuCents,realiseCents,
    ecartCents:realiseCents-prevuCents,
    tauxRealisation:prevuCents===0?null:Math.round(realiseCents/prevuCents*1000)/10,
    depassees,incompletes,
    mention:'Comparaison locale prévisionnel/réalisé sur les saisies, écarts défavorables > 10 % signalés ; versions de budget serveur, re-prévision glissante et validation DAF restent à valider, aucun solde inventé.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_FINANCEFORECAST=api;if(typeof module!=='undefined')module.exports=api;})();
