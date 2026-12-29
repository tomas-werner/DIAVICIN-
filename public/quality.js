// DIAVICIN qualité des données — contrôles sur saisies, score explicable, aucune correction auto.
(function(){
const num=v=>{const n=parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
function audit(entries){
  const issues=[];let checks=0,passed=0;
  const add=(e,r,type,message)=>issues.push({module:e.module,form:e.form,reference:r.Référence||'',type,message});
  for(const e of entries||[]){const r=e.record||{};
    const check=(ok,type,message)=>{checks++;if(ok)passed++;else add(e,r,type,message);};
    check(Boolean(String(r.Référence||'').trim()),'reference','Référence manquante');
    check(Boolean(String(r.Libellé||'').trim()),'libelle','Libellé manquant');
    check(Boolean(String(r.Responsable||'').trim()),'responsable','Responsable manquant');
    check(Boolean(r.Date),'date','Date manquante');
    if(r.Date&&r['Échéance'])check(r['Échéance']>=r.Date,'echeance','Échéance avant la date');
    const ht=num(r['Montant HT']),ttc=num(r['Montant TTC']),tva=num(r['TVA %']);
    if(ht!==null)check(ht>=0,'montant','Montant HT négatif');
    if(ttc!==null)check(ttc>=0,'montant','Montant TTC négatif');
    if(ht!==null&&ttc!==null&&tva!==null){
      const expected=Math.round(ht*(1+tva/100)*100)/100;
      check(Math.abs(expected-ttc)<=0.01,'tva','TTC incohérent avec HT + TVA % (attendu '+expected.toFixed(2)+')');}
    if(r['E-mail'])check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r['E-mail']),'email','E-mail invalide');
  }
  return{issues,checks,passed,score:checks?Math.round(passed/checks*100):100,
    total:(entries||[]).length};
}
const api={audit};
if(typeof window!=='undefined')window.DIAVICIN_QUALITY=api;
if(typeof module!=='undefined')module.exports=api;
})();
