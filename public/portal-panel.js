(function(){
 const $=id=>document.getElementById(id),defs={'Portail acquéreur':'buyer','Portail locataire':'tenant','Portail copropriétaire':'coowner','Portail fournisseur':'supplier','Consentements':'consents','Demandes externes':'requests'};
 let view=null,user=null,ticket=0,controller=null,busy=false;
 const identity=u=>u?.product==='portal'&&u.companyId&&u.userId&&u.permissions?.includes('read')?u.companyId+'|'+u.userId:null;
 const say=s=>$('portalStatus').textContent=s;
 const controls=()=>{$('portalLoad').disabled=!identity(user)||busy;$('portalCreate').disabled=!identity(user)||!user.permissions?.includes('create')||busy;};
 function reset(){ticket++;controller?.abort();busy=false;$('portalRows').replaceChildren();$('portalDossier').value='';$('portalPanel').hidden=!view;$('portalMutation').hidden=!['requests','consents'].includes(view);$('portalCategoryWrap').hidden=view!=='requests';$('portalConsentWrap').hidden=view!=='consents';say(identity(user)?'Consultation du portail sur demande.':'Session portail requise.');controls();}
 window.addEventListener('diavicin:record-context',e=>{const v=e.detail.module==='portails'&&Object.hasOwn(defs,e.detail.form)?defs[e.detail.form]:null;if(v!==view){view=v;reset();}});
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;reset();});
 async function run(create=false){
  const who=identity(user);if(!view||!who||busy)return;
  const seq=++ticket,v=view,signal=(controller=new AbortController()).signal;busy=true;controls();
  const path='/api/portal?'+new URLSearchParams({view:v});
  const get=async(url,opts={})=>{const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal,headers:{'Content-Type':'application/json','X-Diavicin-Expected-Identity':who},...opts});const x=await r.json();if(!r.ok||x.ok!==true)throw Error('refus');return x;};
  try{
   if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;
   if(typeof create==='string'){
     const ack=await get(path,{method:'POST',body:JSON.stringify({action:'withdraw',dossierId:create})});
     if(!ack.durable||!ack.withdrawn)throw Error('retrait');
   }else if(create){const body={action:'create',dossierId:$('portalDossier').value};if(v==='requests')body.category=$('portalCategory').value;else{body.purpose=$('portalPurpose').value;body.choice=$('portalChoice').checked;}const r=await get(path,{method:'POST',body:JSON.stringify(body)});if(r.durable!==true||r.sent!==false)throw Error('reponse');}
   const result=await get(path);if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;
   if(result.durable!==true||!Array.isArray(result.rows)||result.rows.length>50)throw Error('reponse');
   $('portalRows').replaceChildren();
   for(const row of result.rows){const p=document.createElement('p');p.textContent=Object.values(row).join(' · ');if(row.external_ref&&user.permissions.includes('create')){
     const btn=document.createElement('button');btn.type='button';btn.textContent='Retirer définitivement mon accès à '+row.external_ref;
     btn.onclick=()=>{if(confirm('Ce retrait ferme votre accès au dossier et à ses demandes. Continuer ?'))run(row.id)};
     p.append(btn);
    }
    $('portalRows').append(p);}
   say(result.rows.length+' élément(s). Aucun envoi externe.');
  }catch{if(seq===ticket){$('portalRows').replaceChildren();say('Action refusée ou indisponible.');}}finally{if(seq===ticket){busy=false;controls();}}
 }
 $('portalLoad').onclick=()=>run();$('portalCreate').onclick=()=>run(true);reset();
})();
