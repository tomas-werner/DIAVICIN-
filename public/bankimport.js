// DIAVICIN Banque — relevés, doublons, non rapprochées — lot 88, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const cents=v=>v===null?0:Math.round(v*100);
const first=(r,names)=>{for(const n of names){const v=num(r[n]);if(v!==null)return v}return null};
function build(entries){
  const seen=new Map();let lignes=0,doublons=0,nonRapprochees=0,debitCents=0,creditCents=0,incompletes=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/banque|releve|rapprochement|cheque|effet|virement|garantie bancaire/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    const debit=first(r,['Débit MAD','Debit MAD','Débit','Debit','Montant débit']);
    const credit=first(r,['Crédit MAD','Credit MAD','Crédit','Credit','Montant crédit']);
    const montant=first(r,['Montant MAD','Montant']);
    let d=debit===null?0:Math.abs(cents(debit)),c=credit===null?0:Math.abs(cents(credit));
    if(debit===null&&credit===null&&montant!==null){if(montant<0)d=Math.abs(cents(montant));else c=cents(montant)}
    if(d===0&&c===0){incompletes++;continue}
    lignes++;debitCents+=d;creditCents+=c;
    const compte=norm(r.Compte||r['Compte bancaire']||'');
    const date=String(r.Date||r['Date opération']||r.Échéance||'').slice(0,10);
    const ref=norm(r.Référence||r.Reference||r['Référence bancaire']||r.Libellé||'');
    const key=[compte,date,d,c,ref].join('|');
    if(seen.has(key))doublons++;else seen.set(key,1);
    const rapproche=norm(r.Rapprochement||r['Statut rapprochement']||r.Statut||'');
    if(!/rapproche|valide|cloture/.test(rapproche))nonRapprochees++;
  }
  return{lignes,doublons,nonRapprochees,debitCents,creditCents,
    soldeCents:creditCents-debitCents,incompletes,
    mention:'Contrôle local des relevés saisis, empreinte anti-doublon et lignes non rapprochées ; import fichier tracé serveur et validation de clôture restent à valider, aucun rapprochement automatique.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_BANKIMPORT=api;if(typeof module!=='undefined')module.exports=api;})();
