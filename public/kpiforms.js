// DIAVICIN lots 139-142 — formulaires KPI validés, moteur de formules et tableaux justificatifs.
(function(){
const dict=()=> (typeof window!=='undefined'&&window.DIAVICIN_KPIDICT)?window.DIAVICIN_KPIDICT.dictionary():[];
const num=v=>{if(v===null||v===undefined||String(v).trim()==='')return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
const fmt=(v,u)=>v===null?'nd':(Math.round(v*100)/100).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+(u?' '+u:'');
function fieldsFor(k){
 const fields=[
  {key:'periode',label:'Période',type:'month',required:true},
  {key:'societe',label:'Société / dossier',type:'text',required:true},
  {key:'perimetre',label:'Périmètre / programme / centre',type:'text',required:false},
  {key:'a',label:k.numerateur,type:'number',required:true}];
 if(k.denominateur)fields.push({key:'b',label:k.denominateur,type:'number',required:true});
 fields.push(
  {key:'cible',label:'Cible paramétrée par la société ('+k.unite+')',type:'number',required:false},
  {key:'seuilAlerte',label:'Seuil d’alerte paramétré ('+k.unite+')',type:'number',required:false},
  {key:'seuilCritique',label:'Seuil critique paramétré ('+k.unite+')',type:'number',required:false},
  {key:'source',label:'Source / preuve / référence document',type:'text',required:true},
  {key:'responsable',label:'Responsable de la mesure',type:'text',required:true},
  {key:'validateur',label:'Validateur',type:'text',required:true},
  {key:'commentaire',label:'Commentaire / justification métier',type:'textarea',required:false});
 return fields;
}
function forms(){return dict().map(k=>({code:k.code,domaine:k.domaine,nom:k.nom,formule:k.formule,unite:k.unite,statut:k.statut,fields:fieldsFor(k)}))}
function formFor(code){return forms().find(f=>f.code===code)||null}
function compute(k,values){
 const v=values||{},a=num(v.a),b=num(v.b);let result=null,reason='';
 if(a===null)reason='variable principale manquante';
 else if(k.denominateur&&b===null)reason='dénominateur manquant';
 else if(['percent','percentAbs','ratio','average'].includes(k.typeCalcul)&&b===0)reason='dénominateur nul';
 else if(k.typeCalcul==='percent')result=a/b*100;
 else if(k.typeCalcul==='percentAbs')result=a/Math.abs(b)*100;
 else if(k.typeCalcul==='ratio'||k.typeCalcul==='average')result=a/b;
 else if(k.typeCalcul==='difference')result=a-b;
 else if(k.typeCalcul==='maxZeroDifference')result=Math.max(a-b,0);
 else result=a;
 const substitution=k.typeCalcul==='difference'?fmt(a,'')+' − '+fmt(b,''):k.typeCalcul==='maxZeroDifference'?'MAX('+fmt(a,'')+' − '+fmt(b,'')+' ; 0)':k.denominateur?fmt(a,'')+' / '+(k.typeCalcul==='percentAbs'?'|'+fmt(b,'')+'|':fmt(b,''))+(k.typeCalcul.startsWith('percent')?' × 100':''):fmt(a,'');
 return{code:k.code,domaine:k.domaine,nom:k.nom,periode:v.periode||'',formule:k.formule,substitution,result,resultLabel:result===null?'nd':fmt(result,k.unite),unite:k.unite,justification:result===null?'nd : '+reason+'. '+k.justification:k.justification+' Substitution : '+substitution+' = '+fmt(result,k.unite)+'.',source:v.source||k.source,statut:k.statut,nd:result===null,reason};
}
function build(measures){
 const rows=dict().map(k=>{const m=(measures||[]).filter(x=>x&&x.code===k.code).sort((x,y)=>String(y.periode||'').localeCompare(String(x.periode||'')));const cur=m[0]?compute(k,m[0]):compute(k,{});const prev=m[1]?compute(k,m[1]):null;cur.previous=prev?prev.result:null;cur.variation=(cur.result!==null&&prev&&prev.result!==null)?cur.result-prev.result:null;cur.measures=m.length;return cur});
 return{total:rows.length,forms:forms().length,validated:rows.filter(r=>r.statut==='validé').length,withFormula:rows.filter(r=>r.formule&&r.justification).length,measured:rows.filter(r=>r.result!==null).length,nd:rows.filter(r=>r.nd).length,rows,auto:0,mention:'Formulaires et formules KPI validés ; résultat seulement depuis variables et source saisies, nd motivé sinon, aucune alerte ni décision automatique.'};
}
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
function csv(measures){const head=['Code','Domaine','KPI','Statut','Période','Formule','Substitution','Résultat','Unité','Justification','Source'];return [head.join(';')].concat(build(measures).rows.map(r=>[r.code,r.domaine,r.nom,r.statut,r.periode,r.formule,r.substitution,r.result===null?'nd':r.result,r.unite,r.justification,r.source].map(csvCell).join(';'))).join('\n')}
const api={forms,formFor,fieldsFor,compute,build,csv,fmt};
if(typeof window!=='undefined')window.DIAVICIN_KPIFORMS=api;
if(typeof module!=='undefined')module.exports=api;
})();
