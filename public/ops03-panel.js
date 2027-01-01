(function(){
 const $=id=>document.getElementById(id),defs={'admin|Sauvegardes':'backup','ged|Classement GED':'classification','ged|Signatures':'signature_intent'};
 let kind=null,user=null,seq=0,controller,busy=false,scopes=[];
 const identity=u=>['admin','reviewer'].includes(u?.role)&&(kind!=='backup'||u.role==='admin')?window.DIAVICIN_RECORDS_PREVIEW.sessionKey(u):null;
 const say=s=>$('ops03Status').textContent=s;
 const controls=()=>{$('ops03Load').disabled=!identity(user)||busy;$('ops03Create').disabled=!identity(user)||busy||!scopes.length;};
 function reset(){seq++;controller?.abort();scopes=[];busy=false;$('ops03Rows').replaceChildren();$('ops03Scope').replaceChildren();$('ops03Panel').hidden=!kind;$('ops03Mutation').hidden=kind==='backup';$('ops03CategoryWrap').hidden=kind!=='classification';$('ops03Title').textContent=kind==='backup'?'Manifestes de sauvegarde testés':kind==='classification'?'Intentions de classement — aucune application':'Intentions de signature — aucune signature';say(identity(user)?'Consultation sur demande.':'Session autorisée requise.');controls();}
 window.addEventListener('diavicin:record-context',e=>{const k=e.detail.module+'|'+e.detail.form,v=Object.hasOwn(defs,k)?defs[k]:null;if(v!==kind){kind=v;reset();}});
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;reset();});
 async function run(create=false){
  const who=identity(user);if(!who||!kind||busy)return;const chosen=scopes[Number($('ops03Scope').value)],k=kind,ticket=++seq,signal=(controller=new AbortController()).signal;busy=true;controls();
  const path='/api/ops03?'+new URLSearchParams({kind:k});
  const get=async(path,opts={})=>{const r=await fetch(path,{credentials:'same-origin',cache:'no-store',signal,headers:{'Content-Type':'application/json','X-Diavicin-Expected-Identity':who},...opts});const x=await r.json();if(!r.ok||x.ok!==true)throw Error('refus');return x;};
  try{
   if(identity((await get('/api/auth/me')).user)!==who||ticket!==seq)return;
   if(create){if(!chosen||k==='backup')throw Error('scope');const body={action:'create',documentId:chosen.document_id,version:chosen.document_version};if(k==='classification')body.category=$('ops03Category').value;const r=await get(path,{method:'POST',body:JSON.stringify(body)});if(r.durable!==true||r.operationPerformed!==false||r.signaturePerformed!==false)throw Error('reponse');}
   const r=await get(path);if(identity((await get('/api/auth/me')).user)!==who||ticket!==seq)return;
   if(r.durable!==true||r.operationPerformed!==false||!Array.isArray(r.rows)||r.rows.length>50)throw Error('reponse');
   scopes=Array.isArray(r.scopes)?r.scopes:[];$('ops03Scope').replaceChildren();for(const [i,s] of scopes.entries()){const opt=document.createElement('option');opt.value=String(i);opt.textContent=s.document_id+' — v'+s.document_version;$('ops03Scope').append(opt);}
   $('ops03Rows').replaceChildren();for(const row of r.rows){const p=document.createElement('p');p.textContent=Object.values(row).join(' · ');$('ops03Rows').append(p);}say(r.rows.length+' élément(s). Aucune opération externe.');
  }catch{if(ticket===seq){scopes=[];$('ops03Scope').replaceChildren();$('ops03Rows').replaceChildren();say('Action refusée ou indisponible.');}}finally{if(ticket===seq){busy=false;controls();}}
 }
 $('ops03Load').onclick=()=>run();$('ops03Create').onclick=()=>run(true);reset();
})();
