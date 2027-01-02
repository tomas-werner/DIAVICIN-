(function(){
 const $=id=>document.getElementById(id);
 const mode={'Lettrage':['lettering',['entry_date','journal_code','account_code','posting_id','line_no','debit_cents','credit_cents','currency','reversal','lettering_status'],['Date','Journal','Compte','Écriture','Ligne','Débit (centimes)','Crédit (centimes)','Devise','Contrepassation','Lettrage']], 'Plan comptable':['accounts',['code','label','active','postable'],['Code','Libellé','Actif','Imputable']], 'Journaux':['journals',['code','label','active'],['Code','Libellé','Actif']], 'Clôture':['periods',['code','starts_on','ends_on','status'],['Période','Début','Fin','Statut']], 'États de synthèse':['balance',['code','label','debit_cents','credit_cents','balance_cents'],['Compte','Libellé','Débit (centimes)','Crédit (centimes)','Solde (centimes)']], 'Écritures':['entries',['id','entry_date','period_code','journal_code','debit_cents','credit_cents','currency'],['Identifiant','Date','Période','Journal','Débit (centimes)','Crédit (centimes)','Devise']]};
 let current=null,user=null,offset=0,ticket=0,controller=null;
 const identity=u=>['admin','reviewer'].includes(u?.role)?window.DIAVICIN_RECORDS_PREVIEW.sessionKey(u):null;
 const say=s=>$('financeReadStatus').textContent=s;
 const clear=()=>{ticket++;controller?.abort();$('financeReadRows').replaceChildren();$('financeReadHead').replaceChildren();$('financeReadTotals').textContent='';$('financeReadPrev').disabled=true;$('financeReadNext').disabled=true;};
 const reset=()=>{clear();offset=0;$('financeReadPanel').hidden=!current;$('financeReadPeriodWrap').hidden=!['balance','lettering'].includes(current?.[0]);$('financeReadLoad').disabled=!current||!identity(user);say(!identity(user)?'Session comptable autorisée requise.':'Lecture sur demande ; aucun résultat local utilisé.');};
 window.addEventListener('diavicin:record-context',e=>{const c=e.detail;const v=c.module==='compta'&&Object.hasOwn(mode,c.form)?mode[c.form]:null;if(v!==current){current=v;reset();}});
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;reset();});
 async function load(next){
  const who=identity(user);if(!current||!who)return;
  clear();const selected=current,period=['balance','lettering'].includes(selected[0])?$('financeReadPeriod').value.trim():null;if(['balance','lettering'].includes(selected[0])&&!period){say('Saisir le code exact de période.');return;}const seq=ticket;controller=new AbortController();$('financeReadLoad').disabled=true;say('Consultation du serveur…');
  const get=async path=>{const r=await fetch(path,{credentials:'same-origin',cache:'no-store',signal:controller.signal,headers:{'X-Diavicin-Expected-Identity':who}});const x=await r.json();if(!r.ok||x.ok!==true)throw Error('refus');return x;};
  try{
   if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;
   const data=await get('/api/finance-read?'+new URLSearchParams({view:selected[0],offset:String(next),...(period?{period}:{})}));
   if(seq!==ticket)return;
   if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;
   if(data.view!==selected[0]||data.durable!==true||data.readOnly!==true||!Array.isArray(data.rows)||data.rows.length>50)throw Error('reponse');
   const head=document.createElement('tr');for(const label of selected[2]){const th=document.createElement('th');th.textContent=label;head.append(th);}$('financeReadHead').append(head);
   for(const row of data.rows){const tr=document.createElement('tr');for(const field of selected[1]){const td=document.createElement('td');td.textContent=String(row[field]??'—');tr.append(td);}$('financeReadRows').append(tr);}
   if(selected[0]==='lettering'){
    if(data.period!==period||data.letteringPerformed!==false||data.postingPerformed!==false)throw Error('lettrage');
    $('financeReadTotals').textContent='Lignes postées uniquement — aucun rapprochement, solde auxiliaire ou lettrage certifié.';
   }
   if(selected[0]==='balance'){if(data.period!==period||data.statementsCertified!==false||!data.totals||data.totals.debitCents!==data.totals.creditCents)throw Error('balance');
    $('financeReadTotals').textContent='Balance de travail (non certifiée) — période '+period+' : '+(data.totals.accountCount===0?'aucune écriture postée':data.totals.accountCount+' comptes, total débit = crédit '+data.totals.debitCents+' centimes');}
   offset=next;say(data.rows.length+' ligne(s) serveur.');$('financeReadPrev').disabled=offset===0;$('financeReadNext').disabled=data.rows.length!==50||offset>=100000;
  }catch{if(seq===ticket){$('financeReadRows').replaceChildren();$('financeReadHead').replaceChildren();$('financeReadTotals').textContent='';say('Consultation refusée ou indisponible. Aucun repli local.');}}
  finally{if(seq===ticket)$('financeReadLoad').disabled=!identity(user);}
 }
 $('financeReadPeriod').oninput=()=>{clear();offset=0;$('financeReadLoad').disabled=!identity(user);say('Période modifiée : consulter de nouveau.');};
 $('financeReadLoad').onclick=()=>load(0);$('financeReadPrev').onclick=()=>load(Math.max(0,offset-50));$('financeReadNext').onclick=()=>load(offset+50);reset();
})();
