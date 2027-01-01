(function(){
 const $=id=>document.getElementById(id);
 let identity=null,generation=0,controller=null,busy=false,hasOthers=false;
 const status=s=>$('personalSessionsStatus').textContent=s;
 function buttons(){
  $('personalSessionsLoad').disabled=!identity||busy;
  $('personalSessionsRevoke').disabled=!identity||busy||!hasOthers;
  for(const b of $('personalSessionsRows').querySelectorAll('button'))b.disabled=!identity||busy;
 }
 function reset(user){
  generation++;controller?.abort();busy=false;hasOthers=false;
  identity=user?.product==='business'?window.DIAVICIN_RECORDS_PREVIEW.sessionKey(user):null;
  $('personalSessions').hidden=!identity;$('personalSessionsRows').replaceChildren();status('Consultation sur demande.');buttons();
 }
 window.addEventListener('diavicin:record-session',e=>reset(e.detail));
 const date=v=>new Date(v).toLocaleString('fr-MA',{timeZone:'Africa/Casablanca'});
 async function run(action=null,target=null){
  if(!identity||busy)return;
  const who=identity,ticket=++generation,signal=(controller=new AbortController()).signal;
  busy=true;buttons();
  const get=async(opts={})=>{const r=await fetch('/api/auth/sessions',{credentials:'same-origin',cache:'no-store',signal,headers:{'Content-Type':'application/json','X-Diavicin-Expected-Identity':who},...opts});const x=await r.json();if(!r.ok||x.ok!==true||x.durable!==true)throw Error('refus');return x;};
  try{
   if(action){await get({method:'POST',body:JSON.stringify(target?{action,target}:{action})});if(ticket!==generation)return;}
   const r=await get();if(ticket!==generation)return;
   if(!Array.isArray(r.sessions)||r.sessions.length>50)throw Error('reponse');
   $('personalSessionsRows').replaceChildren();hasOthers=false;
   for(const row of r.sessions){
    const li=document.createElement('li');li.textContent=(row.current?'Cette session':'Autre session')+' · Dernière activité : '+date(row.last_seen);
    if(!row.current){hasOthers=true;const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Révoquer';b.setAttribute('aria-label','Révoquer la session ouverte le '+date(row.issued_at));b.onclick=()=>{if(window.confirm('Révoquer cette autre session ?'))run('revoke_other',row.jti);};li.append(' ',b);}
    $('personalSessionsRows').append(li);
   }
   hasOthers=hasOthers||r.truncated===true;
   status((action?'Révocation demandée. ':'')+r.sessions.length+' session(s) active(s)'+(r.truncated?' — liste limitée.':'.'));
  }catch{if(ticket===generation){$('personalSessionsRows').replaceChildren();hasOthers=false;status('Sessions indisponibles ou accès refusé.');}}
  finally{if(ticket===generation){busy=false;buttons();}}
 }
 $('personalSessionsLoad').onclick=()=>run();
 $('personalSessionsRevoke').onclick=()=>{if(window.confirm('Révoquer toutes les autres sessions ? Cette session reste active.'))run('revoke_others');};
 reset(null);
})();
