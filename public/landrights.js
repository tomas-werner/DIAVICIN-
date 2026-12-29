// DIAVICIN Foncier — quotes-parts, servitudes, conditions suspensives — lot 85, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const day=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):null};
function build(entries,today){
  const now=day(today)||Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),new Date().getUTCDate());
  const titres=new Map();let lignes=0,servitudes=0,conditions=0,conditionsRetard=0,piecesManquantes=0;
  for(const e of entries||[]){
    const r=e.record||{};const x=norm(e.module+' '+e.form+' '+r.Libellé);
    if(!/foncier|terrain|titre|acquisition|prospection|partenariat|servitude|condition suspensive/.test(x))continue;
    if(['Annulé','Rejeté'].includes(r.Statut))continue;
    lignes++;
    const tf=String(r['Titre foncier']||r.TF||r['Référence titre']||'Non précisé').trim()||'Non précisé';
    if(!titres.has(tf))titres.set(tf,{tf,quoteParts:0,proprietaires:0});
    const t=titres.get(tf);
    const qp=num(r['Quote-part %']??r['Quote-part']??r['Part %']);
    if(qp!==null){t.quoteParts=Math.round((t.quoteParts+qp)*100)/100;t.proprietaires++}
    if(/servitude/.test(x)||String(r.Servitude||'').trim())servitudes++;
    if(/condition suspensive/.test(x)||String(r['Condition suspensive']||'').trim()){
      conditions++;const due=day(r.Échéance||r.Echeance||r['Date limite']);
      const closed=['Validé','Clôturé'].includes(r.Statut);
      if(!closed&&due!==null&&due<now)conditionsRetard++;
    }
    if(!String(r['Pièce titre']||r['Piece titre']||r.Document||'').trim())piecesManquantes++;
  }
  const rows=[...titres.values()].map(t=>({...t,ecart100:Math.round((100-t.quoteParts)*100)/100,
    complet:Math.abs(100-t.quoteParts)<0.01}));
  return{lignes,titres:rows.length,rows,
    titresIncomplets:rows.filter(t=>t.proprietaires>0&&!t.complet).length,
    servitudes,conditions,conditionsRetard,piecesManquantes,
    mention:'Contrôle local des quotes-parts/servitudes/conditions sur saisies ; GIS, circuit décision investissement, pièces titres GED et signature serveur restent à valider.'};
}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_LANDRIGHTS=api;if(typeof module!=='undefined')module.exports=api;})();
