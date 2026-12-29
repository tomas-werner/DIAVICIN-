// DIAVICIN Stocks — entrepôts, seuils et réapprovisionnement — lot 83, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const first=(r,names)=>{for(const n of names){const v=num(r[n]);if(v!==null)return v}return null};
function build(entries){
  const balances=new Map();let lignes=0,incompletes=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form);
    if(!/stocks|magasin|inventaire|transfert|article|entree|sortie/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    const article=String(r.Article||r['Client / tiers']||r.Libellé||'').trim();
    const entrepot=String(r.Entrepôt||r.Entrepot||r.Magasin||r.Emplacement||'Non précisé').trim()||'Non précisé';
    const entree=first(r,['Quantité entrée','Quantite entree','Entrée','Entree']);
    const sortie=first(r,['Quantité sortie','Quantite sortie','Sortie']);
    let quantite=first(r,['Quantité','Quantite','Stock physique','Quantité stock']);
    if(entree!==null||sortie!==null)quantite=(entree||0)-(sortie||0);
    else if(/sortie/.test(x)&&quantite!==null)quantite=-Math.abs(quantite);
    if(!article||quantite===null){incompletes++;continue}
    const key=norm(entrepot)+'|'+norm(article);
    if(!balances.has(key))balances.set(key,{entrepot,article,quantite:0,seuil:null});
    const b=balances.get(key);b.quantite+=quantite;lignes++;
    const seuil=first(r,['Stock min','Seuil réapprovisionnement','Seuil reapprovisionnement','Seuil minimum']);
    if(seuil!==null)b.seuil=b.seuil===null?seuil:Math.max(b.seuil,seuil);
  }
  const rows=[...balances.values()].map(b=>({...b,quantite:Math.round(b.quantite*1000)/1000,
    aReapprovisionner:b.seuil!==null&&b.quantite<=b.seuil,
    manque:b.seuil===null?0:Math.max(0,Math.round((b.seuil-b.quantite)*1000)/1000)}));
  return{lignes,entrepots:new Set(rows.map(r=>norm(r.entrepot))).size,articles:new Set(rows.map(r=>norm(r.article))).size,
    references:rows.length,alertes:rows.filter(r=>r.aReapprovisionner).length,
    negatifs:rows.filter(r=>r.quantite<0).length,incompletes,rows,
    mention:'Soldes locaux par entrepôt/emplacement et article ; lots/séries, valorisation CMP/FIFO, scan inventaire et verrous serveur restent à valider.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_WAREHOUSE=api;if(typeof module!=='undefined')module.exports=api;})();
