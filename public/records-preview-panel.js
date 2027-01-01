(function(){
 const api=window.DIAVICIN_RECORDS_PREVIEW, catalog=window.DIAVICIN_CATALOG;
 const $=id=>document.getElementById(id);
 let context=null,identity=null,permissions=[],offset=0,generation=0,controller=null,writing=false;
 const message=s=>{$('previewRecordsStatus').textContent=s;};
 function clear(text){generation++;controller?.abort();controller=null;$('previewRecordsRows').replaceChildren();$('previewRecordsPrev').disabled=true;$('previewRecordsNext').disabled=true;message(text);}
 function ready(){return Boolean(identity&&context&&api.eligible(catalog,context.module,context.form));}
 const writeMessage=s=>{$('previewRecordsWriteStatus').textContent=s;};
 function canWrite(){return ready()&&permissions.includes('create')&&api.canCreate(catalog,context.module,context.form);}
 function closeDraft(){$('previewRecordsCreate').hidden=true;$('previewRecordsFields').replaceChildren();}
 function reset(){
  closeDraft();writeMessage('');
  offset=0;clear(!context||!api.eligible(catalog,context.module,context.form)?'Formulaire non raccordé : démonstration locale uniquement.':!identity?'Connexion Business Preview requise.':'Lecture Preview disponible sur demande ; aucun transfert des brouillons locaux.');
  $('previewRecordsLoad').disabled=!ready();$('previewRecordsNew').disabled=!canWrite()||writing;
 }
 window.addEventListener('diavicin:record-context',e=>{
  const c=e.detail;if(context?.module===c.module&&context?.form===c.form)return;
  context=c;reset();
 });
 window.addEventListener('diavicin:record-session',e=>{identity=api.sessionKey(e.detail);permissions=e.detail?.permissions||[];reset();});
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
 $('previewRecordsLoad').onclick=()=>{if(!writing)load(0);};$('previewRecordsPrev').onclick=()=>{if(!writing)load(Math.max(0,offset-50));};$('previewRecordsNext').onclick=()=>{if(!writing)load(offset+50);};
 $('previewRecordsNew').onclick=()=>{
  if(!canWrite()||writing)return;
  closeDraft();writeMessage('');
  for(const f of context.fields.filter(x=>x.name!=='Statut')){
   const label=document.createElement('label');label.textContent=f.name;
   const control=document.createElement(f.type==='select'?'select':f.type==='textarea'?'textarea':'input');
   control.name=f.name;control.required=['Référence','Libellé'].includes(f.name);
   if(f.type==='select'){for(const v of ['',...(f.options||[])]){const opt=document.createElement('option');opt.value=v;opt.textContent=v;control.append(opt);}}
   else if(f.type!=='textarea'){control.type=f.type;if(f.type==='number')control.step='any';}
   label.append(control);$('previewRecordsFields').append(label);
  }
  $('previewRecordsCreate').hidden=false;
 };
 $('previewRecordsCancel').onclick=()=>{if(!writing)closeDraft();};
 $('previewRecordsCreate').onsubmit=async e=>{
  e.preventDefault();if(!canWrite()||writing||$('previewRecordsCreate').hidden)return;
  const snapshot={...context,identity},token=generation,values=Object.fromEntries(new FormData(e.target));
  writing=true;$('previewRecordsSave').disabled=true;$('previewRecordsNew').disabled=true;writeMessage('Enregistrement serveur en cours…');
  try{
   const record=await api.create(fetch.bind(window),catalog,snapshot,snapshot.fields,values);
   if(context?.module!==snapshot.module||context?.form!==snapshot.form||identity!==snapshot.identity||token!==generation)return;
   closeDraft();writeMessage('Brouillon créé sur le serveur. Relecture de la liste…');await load(0);
  }catch(e){if(token===generation){writeMessage('Écriture non confirmée : '+(e.code||'erreur')+'. Relire les fiches avant toute nouvelle tentative.');closeDraft();}}
  finally{writing=false;$('previewRecordsSave').disabled=false;$('previewRecordsNew').disabled=!canWrite();}
 };
 reset();
})();
