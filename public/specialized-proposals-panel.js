(function(){
 const $=id=>document.getElementById(id);
 const defs={
 'admin|Paramètres':['settings',[['parameter','Paramètre',['langue','format_date','delai_relance_jours']],['value','Valeur','setting']]],
 'referentiels|Sociétés & établissements':['establishment',[['code','Code fictif','text'],['kind','Type',['siege','agence','chantier']],['cityCode','Code ville fictif','text']]],
 'referentiels|Banques':['bank',[['code','Code fictif','text'],['kind','Type',['banque','caisse']],['currency','Devise',['MAD']]]],
 'workflow|Relances':['reminder',[['recordId','UUID dossier fictif','text'],['delayDays','Délai (jours)','number'],['channel','Canal',['interne']]]],
 'workflow|Notifications':['notification',[['recordId','UUID dossier fictif','text'],['event','Événement',['validation','rejet','echeance']],['channel','Canal',['interne']]]]
 };
 let selected=null,user=null,seq=0,busy=false,controller;
 const identity=u=>selected&&['admin','reviewer'].includes(u?.role)&&(selected[0]!=='settings'||u.role==='admin')?window.DIAVICIN_RECORDS_PREVIEW.sessionKey(u):null;
 const say=s=>$('specializedProposalStatus').textContent=s;
 const controls=()=>{$('specializedProposalLoad').disabled=busy||!identity(user);$('specializedProposalCreate').disabled=busy||!identity(user);};
 function reset(){
  seq++;controller?.abort();busy=false;$('specializedProposalRows').replaceChildren();$('specializedProposalFields').replaceChildren();$('specializedProposalPanel').hidden=!selected;
  if(selected)for(const [key,label,type] of selected[1]){
   const wrap=document.createElement('label');wrap.textContent=label+' ';
   const input=document.createElement(Array.isArray(type)?'select':'input');input.dataset.key=key;input.dataset.type=Array.isArray(type)?'select':type;input.required=true;
   if(Array.isArray(type)){for(const v of type){const opt=document.createElement('option');opt.value=v;opt.textContent=v;input.append(opt);}}
   else {input.type=type==='number'?'number':'text';if(type==='number'){input.min='1';input.max='90';input.step='1';}input.maxLength=60;}
   wrap.append(input);$('specializedProposalFields').append(wrap);
  }
  say(identity(user)?'Sélectionnez une action.':'Session autorisée requise.');controls();
 }
 function formData(){const d={};for(const e of $('specializedProposalFields').querySelectorAll('[data-key]')){if(!e.checkValidity())throw Error('champ');d[e.dataset.key]=e.dataset.type==='number'?Number(e.value):e.value;}if(d.parameter==='delai_relance_jours')d.value=Number(d.value);return d;}
 window.addEventListener('diavicin:record-context',e=>{const k=e.detail.module+'|'+e.detail.form,v=Object.hasOwn(defs,k)?defs[k]:null;if(v!==selected){selected=v;reset();}});
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;reset();});
 async function call(action,record){
  const who=identity(user);if(!who||busy)return;let data;try{if(['create','edit'].includes(action))data=formData();}catch{say('Champs requis ou invalides.');return;}
  busy=true;controls();const ticket=++seq,mode=selected,signal=(controller=new AbortController()).signal;const headers={'X-Diavicin-Expected-Identity':who,'Content-Type':'application/json'};
  const fetchJson=async(path,opts={})=>{const r=await fetch(path,{credentials:'same-origin',cache:'no-store',signal,headers,...opts});const x=await r.json();if(!r.ok||x.ok!==true)throw Error('refus');return x;};
  const path='/api/specialized-proposals?'+new URLSearchParams({kind:mode[0]});
  try{
   if(identity((await fetchJson('/api/auth/me')).user)!==who||ticket!==seq)return;
   if(action!=='list'){const result=await fetchJson(path,{method:'POST',body:JSON.stringify({action,id:record?.id,version:record?.version,data})});if(result.durable!==true||result.effective!==false)throw Error('reponse');}
   const rows=await fetchJson(path);
   if(identity((await fetchJson('/api/auth/me')).user)!==who||ticket!==seq)return;
   if(rows.durable!==true||rows.effective!==false||!Array.isArray(rows.rows)||rows.rows.length>50||rows.rows.some(r=>r.kind!==mode[0]))throw Error('reponse');
   $('specializedProposalRows').replaceChildren();
   for(const r of rows.rows){const line=document.createElement('div'),label=document.createElement('p');label.textContent=Object.values(r.data).join(' · ')+' — '+r.status+' (v'+r.version+')';line.append(label);
    for(const [act,txt] of [['edit','Modifier avec champs ci-dessus'],['submit','Soumettre'],['approve','Valider proposition'],['reject','Rejeter']].filter(([a])=>Array.isArray(r.actions)&&r.actions.includes(a))){
     const button=document.createElement('button');button.type='button';button.textContent=txt;button.onclick=()=>call(act,r);line.append(button);
    }
    $('specializedProposalRows').append(line);
   }
   say(rows.rows.length+' proposition(s). Aucun effet métier.');
  }catch{if(ticket===seq){$('specializedProposalRows').replaceChildren();say('Action refusée ou indisponible. Aucun repli local.');}}
  finally{if(ticket===seq){busy=false;controls();}}
 }
 $('specializedProposalLoad').onclick=()=>call('list');$('specializedProposalCreate').onclick=()=>call('create');reset();
})();
