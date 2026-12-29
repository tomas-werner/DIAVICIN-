// DIAVICIN VEFA — allocation paiements et séquestre — lot 82, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const cents=v=>v===null?0:Math.round(v*100);
const first=(r,names)=>{for(const n of names){const v=num(r[n]);if(v!==null)return v}return null};
function build(entries){
  const dossiers=new Map();let lignes=0,incompletes=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form);
    if(!/ventes|vefa|appel de fonds|encaissement|sequestre|reservation/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    const contrat=first(r,['Prix de vente MAD','Montant contrat','Prix contrat','Montant VEFA']);
    const appele=first(r,['Montant appelé','Montant appele','Appel de fonds MAD','Montant appel']);
    const paye=first(r,['Montant payé','Montant paye','Montant encaissé','Montant encaisse']);
    const sequestre=first(r,['Montant séquestre','Montant sequestre','Séquestre MAD','Sequestre MAD']);
    if(contrat===null&&appele===null&&paye===null&&sequestre===null){incompletes++;continue}
    const key=norm(r.Dossier||r['Référence contrat']||r.Acquéreur||r.Lot||r.Référence||('ligne-'+lignes));
    if(!dossiers.has(key))dossiers.set(key,{contratCents:0,appeleCents:0,payeCents:0,sequestreCents:0});
    const d=dossiers.get(key);lignes++;
    if(contrat!==null)d.contratCents=Math.max(d.contratCents,cents(contrat));
    d.appeleCents+=cents(appele);d.payeCents+=cents(paye);d.sequestreCents+=cents(sequestre);
  }
  let contratCents=0,appeleCents=0,payeCents=0,sequestreCents=0,soldeCents=0,impayeCents=0,tropPercuCents=0;
  for(const d of dossiers.values()){
    contratCents+=d.contratCents;appeleCents+=d.appeleCents;payeCents+=d.payeCents;sequestreCents+=d.sequestreCents;
    soldeCents+=Math.max(d.contratCents-d.payeCents,0);
    impayeCents+=Math.max(d.appeleCents-d.payeCents,0);
    tropPercuCents+=Math.max(d.payeCents-d.contratCents,0);
  }
  return{dossiers:dossiers.size,lignes,incompletes,contratCents,appeleCents,payeCents,sequestreCents,soldeCents,impayeCents,tropPercuCents,
    mention:'Allocation locale par dossier saisi ; contrat figé, signature, déblocage séquestre et remboursements serveur restent à valider.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_VEFAALLOCATION=api;if(typeof module!=='undefined')module.exports=api;})();
