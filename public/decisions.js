(()=>{
 const routes={
   'compta|Écritures':{finance_post:'Proposer une écriture fictive',finance_reverse:'Contrepasser une écriture fictive'},
   'compta|Clôture':{finance_close:'Clôturer une période fictive'},
   'ged|Documents':{ged_intake:'Déposer un PDF privé fictif (administrateur)',ged_check:'Placer un PDF fictif en quarantaine'},
   'ged|Scan OCR':{ged_check:'Contrôler la transcription de test'},
   'ged|Validation OCR':{ged_check:'Revue humaine du PDF fictif'},
   'ged|Versions':{ged_check:'Décisions par version'},
   'rh|Employés':{hr_employee:'Acte synthétique à valider'},
   'rh|Recrutement':{hr_recruitment:'Acte synthétique à valider'},
   'rh|Contrats':{hr_contract:'Acte synthétique à valider'},
   'rh|Évaluations':{hr_evaluation:'Acte synthétique à valider'},
   'rh|Formation':{hr_training:'Acte synthétique à valider'},
   'rh|Congés & absences':{hr_leave:'Acte synthétique à valider'},
   'paie|Éléments de paie':{hr_payroll_component:'Acte synthétique à valider'},
   'paie|Bulletins':{hr_payslip:'Acte synthétique à valider'},
   'paie|CNSS / AMO':{hr_social:'Acte synthétique à valider'},
   'paie|Congés payés':{hr_paid_leave:'Acte synthétique à valider'},
   'paie|Avances personnel':{hr_advance:'Acte synthétique à valider'},
   'paie|Déclarations sociales':{hr_declaration:'Acte synthétique à valider'},

   "workflow|Boîte d'approbation":{"review_request":"Demande de revue"},
   "workflow|Circuits de validation":{"circuit":"Contrôleur désigné"},
   "workflow|Délégations":{"delegation":"Délégation temporaire"},
   "workflow|Relances":{"reminder_queue":"File interne de relances (administrateur)",workflow_inbox:"Consulter et marquer comme lu"},
   "workflow|Notifications":{"notice_queue":"Notification interne sans envoi",workflow_inbox:"Consulter et marquer comme lu"},
   "workflow|Exceptions":{"exception_review":"Suivi du rejet ou de l’annulation"},
   "admin|Utilisateurs":{"revoke":"Révoquer un accès de recette (deux autres administrateurs requis pour un administrateur)"},
   "admin|Rôles & permissions":{"role_review":"Revue de rôle",hr_grant:"Attribuer ou révoquer une portée RH fictive"},
   "admin|Sociétés / dossiers":{"company_profile":"Profil de recette",portal_link:"Rattacher un dossier de portail fictif"},
   "admin|Paramètres":{"reminder_limit":"Plafond des relances internes"},
   "admin|Journal d'audit":{"audit_review":"Avis sur le mois"},
   "admin|Sauvegardes":{"restore_review":"Revue du manifeste de restauration"},
   'referentiels|Tiers':{party:'Tiers',merge:'Fusion par association de deux codes',legacy_party:'Rapprocher un tiers historique',legacy_tariff:'Rapprocher un tarif historique'},
   'referentiels|Sociétés & établissements':{site:'Établissement'},
   'referentiels|Articles & services':{item:'Article ou service',legacy_item:'Rapprocher un article historique',legacy_tariff:'Rapprocher un tarif historique'},
   'referentiels|Taxes & devises':{tax:'Taux fictif et devise'},
   'referentiels|Banques':{bank_ref:'Banque ou caisse'},
   'referentiels|Unités & nomenclatures':{unit:'Unité'}
 };
 const el=id=>document.getElementById('decision'+id);
 let user,view,epoch=0,offset=0,rows=[],version=0,original=null;
 const who=()=>window.DIAVICIN_RECORDS_PREVIEW.sessionKey(user);
 const say=t=>{el('Status').textContent=t};
 function clear(){
   epoch++;offset=version=0;original=null;rows=[];
   el('Form').hidden=el('More').hidden=true;el('Rows').replaceChildren();el('Fields').replaceChildren();
   el('Load').disabled=false;say('');
 }
 function render(){
   el('Panel').open=false;
   clear();
   const options=routes[view];
   el('Panel').hidden=!options||!who()||!['admin','reviewer'].includes(user?.role)||(view.startsWith('admin|')&&(user.role!=='admin'||user.mfa!==true));
   el('Kind').replaceChildren();
   for(const [kind,label] of Object.entries(options||{}))el('Kind').add(new Option(label,kind));
 }
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;render()});
 window.addEventListener('diavicin:record-context',e=>{
   const next=e.detail.module+'|'+e.detail.form;
   if(next===view)return;
   view=next;render();
 });
 function fields(schema){
   el('Fields').replaceChildren();
   for(const [key,[caption,type]] of Object.entries(schema)){
     const label=document.createElement('label');label.textContent=caption;
     const input=document.createElement(Array.isArray(type)?'select':'input');
     if(Array.isArray(type))for(const v of type)input.add(new Option(v,v));
     else input.type=['number','date','month'].includes(type)?type:'text';
     if(type==='ref')input.placeholder='FICTIF-01';
     input.name=key;input.required=true;label.append(input);el('Fields').append(label);
   }
   if(el('Kind').value==='ged_check')button(el('Fields'),'Extraire le texte du PDF privé',scanPrivate);
   el('Form').hidden=false;
 }
 async function scanPrivate(){
   if(!who()||el('Load').disabled)return;
   const ticket=++epoch,identity=who(),form=el('Form').elements;
   const document=form.namedItem('document').value,revision=form.namedItem('revision').value,ref=form.namedItem('ref').value;
   el('Load').disabled=true;say('Lecture du fichier privé…');
   try{
     const response=await fetch('/api/operations?'+new URLSearchParams({kind:'ged_binary',document,revision}),{
       headers:{'X-Diavicin-Expected-Identity':identity},cache:'no-store',credentials:'same-origin'});
     const body=await response.json();
     if(!response.ok||!body.ok||!body.durable||body.mime!=='application/pdf'||typeof body.base64!=='string'||body.base64.length>2732)throw Error();
     const bytes=Uint8Array.from(atob(body.base64),c=>c.charCodeAt(0));
     const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
     if(hash!==body.sha256||ticket!==epoch||identity!==who())throw Error();
     const result=await window.DIAVICIN_OCR_FILE.scan(new File([bytes],'fixture.pdf',{type:'application/pdf'}),{language:'eng'});
     if(ticket!==epoch||identity!==who()||form.namedItem('document')?.value!==document||form.namedItem('revision')?.value!==revision||form.namedItem('ref')?.value!==ref)return;
     const text=result.text.trim();
     if(!/^FICTIF-[A-Z0-9-]{1,30}$/.test(text))throw Error();
     form.namedItem('ocr').value=text;say('Transcription extraite. Vérifiez le texte avant de soumettre.');
   }catch{if(ticket===epoch)say('Extraction refusée ou incomplète. Vérifiez le document et la transcription.')}
   finally{if(ticket===epoch)el('Load').disabled=false}
 }
 function button(line,label,fn){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;line.append(b);
 }
 function show(result){
   rows=result.rows;el('More').hidden=!result.more;el('Rows').replaceChildren();fields(result.fields);el('Form').hidden=result.readonly===true;
   for(const r of rows){
     const line=document.createElement('p');
     const phase={approved:'Validé',pending:'À relire',rejected:'Rejeté'}[r.phase];
     line.textContent=Object.entries(r.data).map(([k,v])=>(result.fields[k]?.[0]||k)+' '+v).join(' · ')+' — '+phase+' v'+r.version+' ';
     if(r.ack)button(line,'Marquer comme lu',()=>call({action:'acknowledge',code:r.code,version:r.version}));
     if(r.review)for(const [a,t] of [['approve','Valider'],['reject','Rejeter']])
       button(line,t,()=>call({action:a,version:r.version,code:r.code}));
     if(!result.immutable&&r.phase!=='pending')button(line,'Reprendre',()=>{
       for(const [k,v] of Object.entries(r.data))el('Form').elements.namedItem(k).value=v;
       original=r.code;version=r.version;el('Fields').querySelector('input,select')?.focus();
       say('Modification de la version '+version+'. '+(el('Kind').value.startsWith('hr_')&&el('Kind').value!=='hr_grant'?'Renseignez de nouveau le salarié fictif. ':'')+'Actualisez pour créer une autre fiche.');
     });
     el('Rows').append(line);
   }
   say(rows.length+' dossier(s) sur cette page.');
 }
 async function call(data){
   if(!who()||el('Load').disabled)return;
   const ticket=++epoch,identity=who(),kind=el('Kind').value;
   const fetchData=async payload=>{
     const r=await fetch('/api/operations?'+new URLSearchParams({kind,offset}),{
       headers:{'Content-Type':'application/json','X-Diavicin-Expected-Identity':identity},
       cache:'no-store',credentials:'same-origin',method:payload?'POST':'GET',body:JSON.stringify(payload)});
     const body=await r.json();
     if(!r.ok||!body.ok||!body.durable)throw Error(body.error);
     return body;
   };
   el('Load').disabled=true;say('Chargement…');
   try{
     if(data){await fetchData(data);if(ticket!==epoch)return;offset=0}
     const result=await fetchData();
     if(ticket!==epoch||identity!==who())return;
     version=0;original=null;show(result);
   }catch(e){
     if(ticket===epoch){clear();say(e.message==='version_obsolete'?'Version dépassée. Actualisez avant de reprendre.':'Opération refusée ou indisponible. Actualisez pour vérifier l’état enregistré.')}
   }finally{if(ticket===epoch)el('Load').disabled=false}
 }
 el('Form').onsubmit=e=>{
   e.preventDefault();
   const data={};
   for(const f of el('Fields').querySelectorAll('input,select'))data[f.name]=f.type==='number'?f.valueAsNumber:f.value;
   call({action:'propose',data,version,...(original?{code:original}:{})});
 };
 el('Kind').onchange=()=>{clear();call()};
 el('Panel').ontoggle=()=>{if(el('Panel').open&&!el('Panel').hidden)call()};
 el('Load').onclick=()=>{offset=0;call()};
 el('More').onclick=()=>{if(!el('Load').disabled){offset+=50;call()}};
})();
