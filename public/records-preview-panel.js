(function(){
 const api=window.DIAVICIN_RECORDS_PREVIEW, catalog=window.DIAVICIN_CATALOG;
 const $=id=>document.getElementById(id);
 let context=null,identity=null,offset=0,generation=0,controller=null;
 const message=s=>{$('previewRecordsStatus').textContent=s;};
 function clear(text){generation++;controller?.abort();controller=null;$('previewRecordsRows').replaceChildren();$('previewRecordsPrev').disabled=true;$('previewRecordsNext').disabled=true;message(text);}
 function ready(){return Boolean(identity&&context&&api.eligible(catalog,context.module,context.form));}
 function reset(){
  offset=0;clear(!context||!api.eligible(catalog,context.module,context.form)?'Formulaire non raccordé : démonstration locale uniquement.':!identity?'Connexion Business Preview requise.':'Lecture Preview disponible sur demande ; aucun transfert des brouillons locaux.');
  $('previewRecordsLoad').disabled=!ready();
 }
 window.addEventListener('diavicin:record-context',e=>{
  const c=e.detail;if(context?.module===c.module&&context?.form===c.form)return;
  context=c;reset();
 });
 window.addEventListener('diavicin:record-session',e=>{identity=api.sessionKey(e.detail);reset();});
 async function load(nextOffset){
  if(!ready())return;
  clear('Lecture PostgreSQL Preview…');const token=generation;controller=new AbortController();$('previewRecordsLoad').disabled=true;
  const snapshot={...context,identity,offset:nextOffset};
  try{
   const records=await api.list(fetch.bind(window),catalog,snapshot,controller.signal);
   if(token!==generation)return;
   offset=nextOffset;
   for(const record of records){
    const tr=document.createElement('tr');
    for(const value of [record.data['Référence'],record.data['Libellé'],record.status,record.row_version]){
     const td=document.createElement('td');td.textContent=String(value??'');tr.append(td);
    }
    $('previewRecordsRows').append(tr);
   }
   message(records.length?records.length+' fiche(s) PostgreSQL · à partir de '+(offset+1):'Aucune fiche sur cette page PostgreSQL.');
   $('previewRecordsPrev').disabled=offset===0;$('previewRecordsNext').disabled=records.length!==50||offset>=100000;
  }catch(e){if(token===generation)message('Lecture refusée / indisponible : '+(e.code||'erreur')+'. Aucun repli local.');}
  finally{if(token===generation){controller=null;$('previewRecordsLoad').disabled=!ready();}}
 }
 $('previewRecordsLoad').onclick=()=>load(0);$('previewRecordsPrev').onclick=()=>load(Math.max(0,offset-50));$('previewRecordsNext').onclick=()=>load(offset+50);
 reset();
})();
