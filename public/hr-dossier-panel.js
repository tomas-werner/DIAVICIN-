(function(){
 const $=id=>document.getElementById(id),defs={'rh|Employés':'employee','rh|Recrutement':'recruitment','rh|Contrats':'contract','rh|Évaluations':'evaluation','rh|Formation':'training','rh|Congés & absences':'leave','paie|Éléments de paie':'payroll_component','paie|Bulletins':'payslip','paie|CNSS / AMO':'social','paie|Congés payés':'paid_leave','paie|Avances personnel':'advance','paie|Déclarations sociales':'declaration'};
 const labels={ref:'Référence fictive',state:'État',stage:'Étape',category:'Nature',start:'Début',end:'Fin',period:'Période',course:'Formation',hours:'Heures',days:'Jours',cents:'Centimes fictifs',gross:'Brut fictif (centimes)',net:'Net fictif (centimes)',scheme:'Régime'};
 let kind=null,user=null,ticket=0,controller=null;
 const identity=u=>['admin','reviewer'].includes(u?.role)?window.DIAVICIN_RECORDS_PREVIEW.sessionKey(u):null;
 const say=s=>$('hrDossierStatus').textContent=s;
 const reset=()=>{ticket++;controller?.abort();$('hrDossierRows').replaceChildren();$('hrDossierPanel').hidden=!kind;$('hrDossierLoad').disabled=!kind||!identity(user);say(identity(user)?'Consultation sur demande.':'Session autorisée requise.');};
 window.addEventListener('diavicin:record-context',e=>{const k=e.detail.module+'|'+e.detail.form,v=Object.hasOwn(defs,k)?defs[k]:null;if(v!==kind){kind=v;reset();}});
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;reset();});
 $('hrDossierLoad').onclick=async()=>{
  const who=identity(user);if(!who||!kind)return;const seq=++ticket,k=kind,signal=(controller=new AbortController()).signal;$('hrDossierRows').replaceChildren();$('hrDossierLoad').disabled=true;
  const get=async(path)=>{const r=await fetch(path,{credentials:'same-origin',cache:'no-store',signal,headers:{'X-Diavicin-Expected-Identity':who}});const x=await r.json();if(!r.ok||x.ok!==true)throw Error('refus');return x;};
  try{if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;const r=await get('/api/hr-dossiers?'+new URLSearchParams({kind:k}));if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;if(r.durable!==true||r.synthetic!==true||r.readOnly!==true||!Array.isArray(r.rows)||r.rows.length>50)throw Error('reponse');
   for(const row of r.rows){const p=document.createElement('p');p.textContent=Object.entries(row.data).map(([k,v])=>(labels[k]||k)+' : '+String(v)).join(' · ')+' — '+row.status+' (v'+row.version+')';$('hrDossierRows').append(p);}say(r.rows.length+' dossier(s) synthétique(s).');
  }catch{if(seq===ticket){$('hrDossierRows').replaceChildren();say('Consultation refusée ou indisponible.');}}finally{if(seq===ticket)$('hrDossierLoad').disabled=!identity(user);}
 };
 reset();
})();
