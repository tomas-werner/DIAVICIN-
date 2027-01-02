(function(){
 const $=id=>document.getElementById(id);
 const tenant=['tenant_id','UUID tenant fictif','text'];
 const defs={
 'Tenants':['tenants',[['code','Code fictif','text'],['state','État',['draft','disabled']]]],
 'Plans & licences':['plans',[['code','Code fictif','text'],['seat_limit','Places (1–100)','number']]],
 'Abonnements':['subscriptions',[tenant,['plan_id','UUID plan fictif','text']]],
 'Support':['support',[tenant,['category','Catégorie',['access','usage','technical']]]],
 'Consommation':['consumption',[tenant,['period','Période AAAA-MM','text'],['metric','Mesure',['seats','records','storage_bytes']],['declared_value','Valeur simulée','number']]],
 'Supervision':['supervision',[tenant,['component','Composant',['api','database','documents']],['test_state','Résultat simulé',['not_tested','simulated_ok','simulated_error']]]]
 };
 let mode=null,user=null,seq=0,controller,busy=false;
 const identity=u=>u?.product==='saas'&&u.role==='admin'&&u.companyId&&u.userId&&u.permissions?.includes('read')?u.companyId+'|'+u.userId:null;
 const say=s=>$('saasStatus').textContent=s;
 const controls=()=>{$('saasLoad').disabled=busy||!identity(user);$('saasCreate').disabled=busy||!identity(user);};
 function reset(){seq++;controller?.abort();busy=false;$('saasPanel').hidden=!mode;$('saasRows').replaceChildren();$('saasFields').replaceChildren();
  if(mode)for(const [key,label,type] of mode[1]){const wrap=document.createElement('label');wrap.textContent=label+' ';const e=document.createElement(Array.isArray(type)?'select':'input');e.dataset.key=key;e.required=true;if(Array.isArray(type)){for(const v of type){const opt=document.createElement('option');opt.value=v;opt.textContent=v;e.append(opt);}}else{e.type=type;e.maxLength=60;if(type==='number'){e.min=key==='seat_limit'?'1':'0';e.max=key==='seat_limit'?'100':'1000000000';e.step='1';}}wrap.append(e);$('saasFields').append(wrap);}
  say(identity(user)?'Simulation à consulter ou enregistrer.':'Session administrateur SaaS requise.');controls();
 }
 window.addEventListener('diavicin:record-context',e=>{const v=e.detail.module==='saas'&&Object.hasOwn(defs,e.detail.form)?defs[e.detail.form]:null;if(v!==mode){mode=v;reset();}});
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;reset();});
 async function run(create=false){
  const who=identity(user);if(!who||!mode||busy)return;
  const data={};if(create===true)for(const e of $('saasFields').querySelectorAll('[data-key]')){if(!e.checkValidity()){say('Champ invalide.');return;}data[e.dataset.key]=e.type==='number'?Number(e.value):e.value;}
  const t=++seq,m=mode,signal=(controller=new AbortController()).signal;busy=true;controls();
  const get=async(path,opts={})=>{const r=await fetch(path,{credentials:'same-origin',cache:'no-store',signal,headers:{'Content-Type':'application/json','X-Diavicin-Expected-Identity':who},...opts});const x=await r.json();if(!r.ok||!x.ok)throw Error('refus');return x;};
  const path='/api/saas?'+new URLSearchParams({view:m[0]});
  try{if(identity((await get('/api/auth/me')).user)!==who||seq!==t)return;
   if(create){const x=await get(path,{method:'POST',body:JSON.stringify(create===true?{action:'create',data}:create)});if(x.durable!==true||x.simulation!==true||x.billed!==false||x.provisioned!==false)throw Error('reponse');}
   const r=await get(path);if(identity((await get('/api/auth/me')).user)!==who||seq!==t)return;if(r.durable!==true||r.simulation!==true||!Array.isArray(r.rows)||r.rows.length>50)throw Error('reponse');
   $('saasRows').replaceChildren();for(const row of r.rows){const p=document.createElement('p');const {actions=[],quota,...info}=row;p.textContent=Object.values(info).join(' · ')+' '+(quota?'Places déclarées '+quota.used+'/'+quota.limit+(quota.exceeded?' — quota dépassé':' — '+quota.remaining+' restantes')+' ':'');
     for(const next of actions){
       const button=document.createElement('button');button.type='button';
       button.textContent={active:'Activer',disabled:'Désactiver',suspended:'Suspendre',cancelled:'Résilier',open:'Ouvrir',resolved:'Résoudre',closed:'Clore'}[next]+' en simulation';
       button.onclick=()=>run({action:'advance',id:row.id,version:row.version,next});p.append(button);
     }$('saasRows').append(p);}say(r.rows.length+' simulation(s). Aucun paiement.');
  }catch{if(seq===t){$('saasRows').replaceChildren();say('Action refusée ou indisponible.');}}finally{if(seq===t){busy=false;controls();}}
 }
 $('saasLoad').onclick=()=>run();$('saasCreate').onclick=()=>run(true);reset();
})();
