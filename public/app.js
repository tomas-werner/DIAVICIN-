const C=window.DIAVICIN_CATALOG;let module=C.modules[0],form=module.forms[0],editIndex=-1,page=0;
const $=id=>document.getElementById(id),key=()=>'diavicin:'+module.id+':'+form;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isRecord=v=>Boolean(v&&typeof v==='object'&&!Array.isArray(v));
const load=()=>{try{const v=JSON.parse(localStorage.getItem(key())||'[]');return Array.isArray(v)?v.filter(isRecord):[]}catch{return[]}},save=v=>localStorage.setItem(key(),JSON.stringify(v));
const audit=(action,detail)=>{const k='diavicin:audit';let a=[];try{const v=JSON.parse(localStorage.getItem(k)||'[]');if(Array.isArray(v))a=v.filter(isRecord)}catch{}a.unshift({action,detail,module:module.id,form,by:window.DIAVICIN_USER?.email||'local',at:new Date().toISOString()});localStorage.setItem(k,JSON.stringify(a.slice(0,500)))};
const SPECIFIC=[[/lot|résidence|bâtiment|disponibilit/i,['Programme','Bâtiment','Étage','Typologie','Surface m²','Titre foncier','Prix m²']],[/prospect|client|acquéreur|crm/i,['Téléphone','E-mail','Source','Budget déclaré','Consentement']],[/contrat|vefa|acte|notair/i,['Acquéreur','Lot','Notaire','Date signature','Jalon VEFA %']],[/appel de fonds|encaissement|paiement|séquestre/i,['Échéance n°','Mode de paiement','Banque','Référence instrument','Séquestre']],[/chantier|situation|réserve|réception/i,['Marché','Entreprise','Avancement %','Retenue garantie %']],[/achat|commande|fournisseur/i,['Fournisseur','Centre de coût','Budget disponible','Délai livraison']],[/employé|contrat|congé|paie|bulletin/i,['Matricule','Poste','Date embauche','Salaire brut']],[/bail|locataire|loyer/i,['Bien','Locataire','Loyer mensuel','Dépôt garantie']],[/copropri|syndic|assemblée/i,['Copropriété','Tantièmes','Clé de répartition']],[/ticket|sav|intervention/i,['Priorité SAV','Garantie','Intervenant','Délai SLA']],[/document|ocr|ged|signature/i,['Type document','SHA-256','Confiance OCR %','Validation humaine']]];
const fieldDefsFor=(targetModule=module,targetForm=form)=>{const defs=new Map();
 const add=(name,type,options)=>{if(!defs.has(name))defs.set(name,{name,type:type||'text',options})};
 for(const f of C.fields)add(f,f==='Statut'?'select':f==='Priorité'?'select':f==='Devise'?'select':f==='Notes'?'textarea':(f.includes('Date')||f==='Échéance')?'date':/Montant|TVA/.test(f)?'number':'text',f==='Statut'?C.statuses:f==='Priorité'?['Critique','Haute','Normale','Basse']:f==='Devise'?['MAD','EUR','USD']:undefined);
 for(const [n,t,o] of (window.DIAVICIN_FORMDEFS?.[targetModule.id]||[]))add(n,t,o);
 for(const f of SPECIFIC.filter(([re])=>re.test(targetForm+' '+targetModule.name)).flatMap(([,f])=>f))add(f,/Montant|Surface|Prix|Budget|Salaire|Loyer|Dépôt|Avancement|Retenue|Jalon|Confiance/.test(f)?'number':f==='E-mail'?'email':'text');
 return [...defs.values()]};
const fieldsFor=()=>fieldDefsFor().map(d=>d.name);
const TRANSITIONS={submit:['Brouillon','Rejeté'],approve:['En attente validation'],reject:['En attente validation'],return:['En attente validation','Rejeté'],close:['Validé'],cancel:['Brouillon','En cours','En attente validation','Validé']};
const LABELS={submit:'Soumettre',approve:'Approuver',reject:'Rejeter',return:'Retourner',close:'Clôturer',cancel:'Annuler'};
const TARGET={submit:'En attente validation',approve:'Validé',reject:'Rejeté',return:'Brouillon',close:'Clôturé',cancel:'Annulé'};
$('role').innerHTML=C.roles.map(r=>`<option>${esc(r)}</option>`).join('');
$('statusFilter').innerHTML+='<option>'+C.statuses.map(esc).join('</option><option>')+'</option>';
$('kModules').textContent=C.modules.length;$('kForms').textContent=C.modules.reduce((a,m)=>a+m.forms.length,0);$('kRoles').textContent=C.roles.length;
fetch('/api/health').then(r=>r.json()).then(x=>$('health').textContent=x.ok?'Service OK':'Service à vérifier').catch(()=>$('health').textContent='Mode local');
const openNavGroups=new Set();
const mobileNav=window.matchMedia('(max-width:820px)');
const navPanel=$('navPanel');
function syncNavPanel(){if(navPanel)navPanel.open=!mobileNav.matches;}
syncNavPanel();mobileNav.addEventListener('change',syncNavPanel);
function nav(){const q=$('search').value.trim().toLowerCase();const S=window.DIAVICIN_STRUCTURE;
 const btn=m=>{const c=S?.classify(m.id);const active=m.id===module.id;
 return `<button type="button" data-id="${esc(m.id)}" class="${active?'active':''}" ${active?'aria-current="page"':''} title="${esc(c?c.productName+' · '+c.layerName+' · '+c.codes.join(', '):'')}"><span>${esc(m.icon)} ${esc(m.name)}</span>${c?' <small>'+esc(c.codes.join(' · '))+'</small>':''}</button>`;};
 const groups=S?.groupNav(C.modules,q);
 $('nav').innerHTML=groups?groups.map(g=>`<details class="navgroup" data-group="${esc(g.nav)}" ${q||openNavGroups.has(g.nav)||g.modules.some(m=>m.id===module.id)?'open':''}><summary><span>${esc(g.nav)}</span><small>${g.modules.length}</small></summary><div class="navitems">${g.modules.map(btn).join('')}</div></details>`).join('')||'<p class="hint">Aucun module trouvé.</p>'
 :C.modules.filter(m=>(m.name+' '+m.forms.join(' ')).toLowerCase().includes(q)).map(btn).join('');
 $('nav').querySelectorAll('details.navgroup').forEach(d=>d.addEventListener('toggle',()=>{if(!$('search').value.trim()){if(d.open)openNavGroups.add(d.dataset.group);else openNavGroups.delete(d.dataset.group);}}));
 $('nav').querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.id;module=C.modules.find(m=>m.id===id);form=module.forms[0];page=0;openNavGroups.clear();render();
  if(mobileNav.matches){navPanel.open=false;$('moduleTitle').focus();}else $('nav').querySelector('button[aria-current="page"]')?.focus({preventScroll:true});
 });}
function inboxCount(){return allEntries().filter(e=>e.record.Statut==='En attente validation').length}
function allEntries(){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith('diavicin:'))continue;const parts=k.split(':'),mod=C.modules.find(m=>m.id===parts[1]),frm=parts.slice(2).join(':');if(!mod||!mod.forms.includes(frm))continue;try{const rows=JSON.parse(localStorage.getItem(k)||'[]');if(Array.isArray(rows))for(const record of rows)if(isRecord(record))out.push({module:mod.id,form:frm,record})}catch{}}return out}
function renderKpi(){if(!window.DIAVICIN_KPI)return;const k=DIAVICIN_KPI.compute(allEntries());
 const card=(v,l)=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`;
 $('kpiCards').innerHTML=card(k.total,'lignes saisies')+card(k.pending,'en attente validation')+card(k.overdue,'échéances dépassées')+card(k.due7,'échéances ≤ 7 jours')+card(DIAVICIN_KPI.fmtMad(k.validatedCents),'TTC validé/clôturé')+card(DIAVICIN_KPI.fmtMad(k.totalCents),'TTC total saisi')+card(k.approvalRate===null?'nd':k.approvalRate+' %','taux validation')+card(DIAVICIN_KPI.fmtMad(k.avgTtcCents),'TTC moyen / ligne');
 $('kpiNote').textContent=k.total?'Calculé sur vos saisies uniquement':'Aucune saisie : KPI à zéro, rien d’inventé';
 const max=Math.max(1,...Object.values(k.byStatus));
 $('kpiBars').innerHTML=Object.entries(k.byStatus).map(([st,n])=>`<div class="bar"><span>${esc(st)}</span><i><b style="width:${Math.round(n/max*100)}%"></b></i><span>${n}</span></div>`).join('')+(k.topModules.length?'<p class="hint">Modules actifs : '+k.topModules.map(m=>esc(m.module)+' ('+m.count+')').join(' · ')+'</p>':'');}
function render(){renderKpi();nav();$('moduleTitle').textContent=module.icon+' '+module.name;
{const c=window.DIAVICIN_STRUCTURE?.classify(module.id);
$('moduleMeta').textContent=module.forms.length+' formulaires · poste : '+$('role').value+' · boîte d’approbation : '+inboxCount()+' en attente'+(c?' · '+c.nav+' · '+c.productName+' · '+c.layerName+' · '+c.codes.join(', '):'');}
$('formTitle').textContent=form;
window.dispatchEvent(new CustomEvent('diavicin:record-context',{detail:{module:module.id,form,fields:fieldDefsFor()}}));
$('forms').innerHTML=module.forms.map(f=>`<button class="${f===form?'active':''}" aria-pressed="${f===form}" data-f="${esc(f)}">${esc(f)}</button>`).join('');
document.querySelectorAll('#forms button').forEach(b=>b.onclick=()=>{form=b.dataset.f;page=0;render()});
const rows=load(),q=$('filter').value.toLowerCase(),st=$('statusFilter').value;
let shown=rows.map((r,i)=>[r,i]).filter(([r])=>(!st||r.Statut===st)&&JSON.stringify(r).toLowerCase().includes(q));
const sortMode=$('sortSel')?.value||'';
if(sortMode==='ref')shown.sort((x,y)=>String(x[0].Référence||'').localeCompare(String(y[0].Référence||'')));
if(sortMode==='date')shown.sort((x,y)=>String(x[0].Date||'').localeCompare(String(y[0].Date||'')));
if(sortMode==='ttc')shown.sort((x,y)=>(parseFloat(y[0]['Montant TTC'])||0)-(parseFloat(x[0]['Montant TTC'])||0));
if(sortMode==='statut')shown.sort((x,y)=>String(x[0].Statut||'').localeCompare(String(y[0].Statut||'')));
const PAGE=50,totalShown=shown.length,pages=Math.max(1,Math.ceil(totalShown/PAGE));page=Math.min(Math.max(0,page),pages-1);shown=shown.slice(page*PAGE,(page+1)*PAGE);
if($('pageInfo'))$('pageInfo').textContent=totalShown?('Affichage '+(page*PAGE+1)+'–'+(page*PAGE+shown.length)+' / '+totalShown+' lignes filtrées · page '+(page+1)+' / '+pages):'Aucune ligne filtrée';
if($('pagePrev'))$('pagePrev').disabled=page===0;if($('pageNext'))$('pageNext').disabled=page>=pages-1;
$('rows').innerHTML=shown.length?shown.map(([r,i])=>`<tr><td>${esc(r.Référence)}</td><td>${esc(r.Libellé)}</td><td>${esc(r.Responsable)}</td><td>${esc(r.Date)}</td><td>${esc(r.Statut)}</td><td>${esc(r['Montant TTC'])}</td><td class="actions"><button class="secondary" data-edit="${i}">Modifier</button>${Object.keys(TRANSITIONS).filter(a=>TRANSITIONS[a].includes(r.Statut)).map(a=>`<button class="secondary" data-act="${a}" data-i="${i}">${LABELS[a]}</button>`).join('')}<button class="secondary" data-del="${i}">Supprimer</button></td></tr>`).join('')
:'<tr class="example"><td>EXEMPLE</td><td>Ligne grisée — disparaît à la première saisie</td><td>—</td><td>—</td><td>Brouillon</td><td>—</td><td>—</td></tr>';
document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Supprimer cette ligne ?')){const [gone]=rows.splice(+b.dataset.del,1);save(rows);audit('delete',gone?.Référence);render()}});
document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openDialog(+b.dataset.edit));
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>doTransition(+b.dataset.i,b.dataset.act));}
function doTransition(i,action){const rows=load(),r=rows[i];if(!r)return;
  let reason='';if(['reject','return','cancel'].includes(action)){reason=prompt('Motif obligatoire :')||'';if(!reason.trim()){alert('Motif requis.');return}}
  const me=window.DIAVICIN_USER?.email||'local';
  if(['approve','reject'].includes(action)&&r._createdBy&&r._createdBy===me&&me!=='local'){alert('Séparation des tâches : vous ne pouvez pas valider votre propre saisie.');return}
  const perm={submit:'submit',approve:'approve',reject:'reject',return:'reject',close:'approve',cancel:'approve'}[action];
  if(window.DIAVICIN_USER&&perm&&!window.DIAVICIN_USER.permissions.includes(perm)){alert('Permission refusée pour ce rôle.');return}
  const from=r.Statut;r.Statut=TARGET[action];r._version=(r._version||1)+1;r._updatedAt=new Date().toISOString();
  r._history=[...(Array.isArray(r._history)?r._history:[]),{action,from,to:r.Statut,by:me,reason,at:r._updatedAt}];
  save(rows);audit(action,r.Référence+' '+from+' → '+r.Statut+(reason?' ('+reason+')':''));render();}
function openDialog(i=-1){editIndex=i;const r=i>=0?load()[i]:{};
  $('dlgTitle').textContent=form+(i>=0?' — modification':' — nouvelle saisie');
  const definitions=fieldDefsFor();
  const control=d=>{const f=d.name;const req=['Référence','Libellé'].includes(f);
   const ctl=d.type==='select'?`<select name="${esc(f)}"><option value=""></option>${(d.options||[]).map(o=>`<option ${r[f]===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`
    :d.type==='textarea'?`<textarea name="${esc(f)}">${esc(r[f])}</textarea>`
    :`<input name="${esc(f)}" value="${esc(r[f])}" type="${d.type}" ${d.type==='number'?'step="0.01"':''} ${req?'required':''}>`;
   return `<label class="${d.type==='textarea'?'wide-field':''}">${esc(f)}${req?' *':''}${ctl}</label>`;};
  const blocks=window.DIAVICIN_UXP1.groupFields(definitions,window.DIAVICIN_FICHECOMMUNE.BLOCKS);
  $('fields').innerHTML=blocks.map(b=>`<fieldset class="form-block" data-block="${esc(b.id)}"><legend>${esc(b.name)}</legend>${b.fields.length?'<div class="grid">'+b.fields.map(control).join('')+'</div>':'<p class="hint">Aucun champ spécifique à ce formulaire.</p>'}</fieldset>`).join('');
  $('dlgSummary').textContent=blocks.length+' blocs · '+definitions.length+' champs · * obligatoires';
  $('dlg').showModal();$('fields').scrollTop=0;
  $('fields').querySelector('input[required]')?.focus({preventScroll:true});}
const resetPageRender=()=>{page=0;render()};$('search').oninput=resetPageRender;$('filter').oninput=resetPageRender;$('statusFilter').onchange=resetPageRender;$('role').onchange=render;
if($('pagePrev'))$('pagePrev').onclick=()=>{if(page>0){page--;render()}};if($('pageNext'))$('pageNext').onclick=()=>{page++;render()};
$('newBtn').onclick=()=>openDialog(-1);
$('entryForm').addEventListener('submit',e=>{if(e.submitter?.value==='cancel')return;
  const data=Object.fromEntries(new FormData(e.target));
  if(!data['Référence']?.trim()||!data['Libellé']?.trim()){e.preventDefault();alert('Référence et Libellé requis.');return}
  if(data.Date&&data['Échéance']&&data['Échéance']<data.Date){e.preventDefault();alert('Échéance avant la date.');return}
  const htCents=Math.round(parseFloat(String(data['Montant HT']||'').replace(',','.'))*100);
  if(Number.isFinite(htCents)&&!data['Montant TTC']){const rate=Math.round((parseFloat(String(data['TVA %']||'0').replace(',','.'))||0)*100);data['Montant TTC']=(Math.round(htCents*(10000+rate)/10000)/100).toFixed(2)}
  const rows=load();
  if(rows.some((r,i)=>i!==editIndex&&r.Référence===data.Référence)){e.preventDefault();alert('Doublon : référence déjà utilisée dans ce formulaire.');return}
  if(editIndex>=0){data._createdAt=rows[editIndex]._createdAt;data._createdBy=rows[editIndex]._createdBy;data._history=Array.isArray(rows[editIndex]._history)?rows[editIndex]._history:[];data._version=(rows[editIndex]._version||1)+1;rows[editIndex]=data;audit('update',data.Référence)}
  else{data._createdAt=new Date().toISOString();data._createdBy=window.DIAVICIN_USER?.email||'local';data._role=$('role').value;data._version=1;data._history=[{action:'create',to:data.Statut,by:data._createdBy,at:data._createdAt}];rows.unshift(data);audit('create',data.Référence)}
  save(rows);render();});
$('exportBtn').onclick=()=>{const rows=load(),cols=fieldsFor(),cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};const csv='\ufeff'+[cols.map(cell).join(';'),...rows.map(r=>cols.map(f=>cell(r[f])).join(';'))].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='diavicin-'+module.id+'.csv';a.click();audit('export',rows.length+' lignes')};
render();
// --- Auth DIAVICIN (lot 1) ---
window.DIAVICIN_USER=null;
let sessionEpoch=0;
window.addEventListener('diavicin:record-session',()=>{
  ++sessionEpoch;
  $('recoveryCodesOutput').textContent='';
  $('recoveryCodesPassword').value='';
  $('recoveryCodesStatus').textContent='Renouveler révoque les codes précédents.';
  $('recoveryCodesPanel').hidden=true;
});
async function refreshSession(){window.DIAVICIN_USER=null;window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:null}));const ticket=sessionEpoch;try{const r=await fetch('/api/auth/me',{cache:'no-store'});const x=await r.json();if(ticket!==sessionEpoch)return;window.DIAVICIN_USER=x.user;window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:x.user}));
  $('sessionBadge').textContent=x.user?('Connecté : '+x.user.name+' · '+x.user.role):(x.authConfigured?'Non connecté':'Auth non configurée');
  $('authState').textContent=x.user?('Session active — '+x.user.email+' ('+x.user.role+') · '+x.user.company):(x.authConfigured?'Connectez-vous avec votre compte DIAVICIN.':'Aucun compte configuré : fournir e-mail admin, hash mot de passe et secret de session en variables chiffrées.');
  $('logoutBtn').hidden=!x.user;$('loginForm').querySelector('button[type=submit]').hidden=Boolean(x.user);
  $('recoveryCodesPanel').hidden=!(x.user?.product==='business'&&x.user?.mfa===true);
  if(!(x.user?.product==='business'&&x.user?.mfa===true)){$('recoveryCodesOutput').textContent='';$('recoveryCodesPassword').value='';}
  const ro=x.user&&!x.user.permissions.includes('create');$('newBtn').disabled=Boolean(ro);$('newBtn').title=ro?'Lecture seule pour ce rôle':'';
 }catch{$('sessionBadge').textContent='Session indisponible';}}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();
  const recovery=$('loginRecoveryCode').value.trim();
  const r=await fetch(recovery?'/api/auth/recover':'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify(recovery?{email:$('loginEmail').value,password:$('loginPassword').value,code:recovery}:{email:$('loginEmail').value,password:$('loginPassword').value,totp:$('loginTotp').value})});
  const x=await r.json();$('loginPassword').value='';$('loginTotp').value='';$('loginRecoveryCode').value='';
  $('authState').textContent=r.ok?('Bienvenue '+x.user.name):('Connexion refusée : '+(x.detail||x.error));refreshSession();});
$('recoveryCodesForm').addEventListener('submit',async e=>{e.preventDefault();
  const epoch=sessionEpoch;
  const who=window.DIAVICIN_USER?.companyId+'|'+window.DIAVICIN_USER?.userId;
  $('recoveryCodesOutput').textContent='';$('recoveryCodesStatus').textContent='Vérification et renouvellement en cours…';
  try{const r=await fetch('/api/auth/recovery-codes',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-Diavicin-Expected-Identity':who},body:JSON.stringify({password:$('recoveryCodesPassword').value})});const x=await r.json();
    if(epoch!==sessionEpoch)return;
    $('recoveryCodesPassword').value='';if(!r.ok||x.ok!==true||!Array.isArray(x.codes))throw Error('refus');
    $('recoveryCodesOutput').textContent=x.codes.join('\n');$('recoveryCodesStatus').textContent='Codes affichés une fois. Enregistrez-les dans un gestionnaire sécurisé; cette page ne les stocke pas.';
  }catch{if(epoch!==sessionEpoch)return;$('recoveryCodesPassword').value='';$('recoveryCodesOutput').textContent='';$('recoveryCodesStatus').textContent='Renouvellement refusé ou indisponible.';}
});
$('logoutBtn').onclick=async()=>{window.dispatchEvent(new CustomEvent('diavicin:record-session',{detail:null}));await fetch('/api/auth/logout',{method:'POST'});refreshSession();};
refreshSession();

// --- OCR DIAVICIN : lecture locale, destination explicite, revue avant écriture ---
let ocrExtracted=null,ocrSuggestion=null,ocrGeneration=0,ocrController=null,ocrPinned=false,ocrBusy=false;
const ocrTarget=()=>{
 const m=C.modules.find(x=>x.id===$('ocrModule').value);
 const f=$('ocrForm').value;
 return m&&m.forms.includes(f)?{m,f}:null;
};
function ocrSelectTarget(m,f){
 $('ocrModule').value=m.id;
 $('ocrForm').innerHTML=m.forms.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
 $('ocrForm').value=m.forms.includes(f)?f:m.forms[0];
}
$('ocrModule').innerHTML=C.modules.map(m=>'<option value="'+esc(m.id)+'">'+esc(m.name)+'</option>').join('');
ocrSelectTarget(module,form);
function ocrShowMapping(){
 const target=ocrTarget();$('ocrApprove').disabled=true;
 if(!ocrExtracted||!target){$('ocrResult').innerHTML='';return;}
 const result=DIAVICIN_OCR.mapFields(ocrExtracted,fieldDefsFor(target.m,target.f));
 const rows=result.mapped.map(x=>'<tr><td>'+esc(x.source)+'</td><td>'+esc(x.target)+'</td><td>'+esc(x.value)+'</td><td>'+esc(x.confidence??'—')+'</td></tr>').join('');
 const skipped=result.unmapped.map(x=>'<li>'+esc(x.source)+' — '+esc(x.reason)+'</li>').join('');
 $('ocrResult').innerHTML=(rows?'<div class="tablewrap"><table><thead><tr><th>Reconnu</th><th>Champ dédié</th><th>Valeur proposée</th><th>Indice</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="hint">Aucune correspondance exploitable.</p>')
 +(skipped?'<p class="hint">Non transférés :</p><ul>'+skipped+'</ul>':'')
 +(ocrExtracted.warnings.length?'<p class="hint">'+esc(ocrExtracted.warnings.join(' · '))+'</p>':'')
 +'<p class="hint">'+result.mapped.length+' champ(s) à vérifier dans '+esc(target.m.name)+' / '+esc(target.f)+'. Indices indicatifs, pas une validation.</p>';
 $('ocrApprove').disabled=!result.mapped.length||ocrBusy;
}
function ocrAnalyse(text){
 ocrExtracted=DIAVICIN_OCR.extract(text);for(const k of Object.keys(ocrExtracted.fields))ocrExtracted.fields[k]=DIAVICIN_OCR.redactCin(ocrExtracted.fields[k]);ocrSuggestion=DIAVICIN_OCR.suggestTarget(text,C);
 $('ocrText').value=DIAVICIN_OCR.redactCin(text);
 // Seulement depuis l'espace GED : proposer une destination plus spécifique, modifiable.
 const target=ocrTarget();
 if(!ocrPinned&&target?.m.id==='ged'&&ocrSuggestion){
  const found=C.modules.find(m=>m.id===ocrSuggestion.moduleId);
  if(found)ocrSelectTarget(found,ocrSuggestion.form);
 }
 $('ocrSuggestion').textContent=ocrSuggestion?'Destination proposée : '+(C.modules.find(m=>m.id===ocrSuggestion.moduleId)?.name||'')+' / '+ocrSuggestion.form+' (à confirmer)':'';
 $('ocrUseSuggestion').disabled=!ocrSuggestion;
 ocrShowMapping();
}
function ocrReset(){
 ocrGeneration++;ocrController?.abort();ocrController=null;ocrBusy=false;
 ocrExtracted=null;ocrSuggestion=null;$('ocrText').value='';$('ocrFile').value='';
 $('ocrMeta').textContent='';$('ocrResult').innerHTML='';$('ocrSuggestion').textContent='';
 $('ocrUseSuggestion').disabled=true;$('ocrApprove').disabled=true;$('ocrFile').disabled=false;$('ocrAnalyze').disabled=false;
}
$('ocrModule').onchange=()=>{ocrPinned=true;const m=C.modules.find(x=>x.id===$('ocrModule').value);if(m)ocrSelectTarget(m,m.forms[0]);ocrShowMapping();};
$('ocrForm').onchange=()=>{ocrPinned=true;ocrShowMapping();};
$('ocrUseCurrent').onclick=()=>{ocrPinned=true;ocrSelectTarget(module,form);ocrShowMapping();};
$('ocrUseSuggestion').onclick=()=>{if(!ocrSuggestion)return;const m=C.modules.find(x=>x.id===ocrSuggestion.moduleId);if(m){ocrPinned=true;ocrSelectTarget(m,ocrSuggestion.form);ocrShowMapping();}};
$('ocrText').oninput=()=>{ocrExtracted=null;ocrSuggestion=null;$('ocrUseSuggestion').disabled=true;$('ocrSuggestion').textContent='';ocrShowMapping();};
$('ocrFile').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 ocrReset();const run=ocrGeneration;const controller=new AbortController();ocrController=controller;ocrBusy=true;
 $('ocrFile').disabled=true;$('ocrAnalyze').disabled=true;
 if(!ocrPinned)ocrSelectTarget(module,form);
 $('ocrMeta').textContent='Lecture locale en cours…';
 const timer=setTimeout(()=>controller.abort(),120000);
 const aborted=new Promise((_,reject)=>controller.signal.addEventListener('abort',()=>reject(Object.assign(new Error('annule'),{code:'annule'})),{once:true}));
 try{
  const result=await Promise.race([DIAVICIN_OCR_FILE.scan(f,{language:$('ocrLanguage').value,forceOcr:$('ocrForce').checked,signal:controller.signal,progress:p=>{
   if(run!==ocrGeneration)return;
   $('ocrMeta').textContent=p.stage==='pdf'?'Lecture page '+p.page+'/'+p.pages+'…':'OCR local en cours…';
  }}),aborted]);
  if(run!==ocrGeneration)return;
  $('ocrMeta').textContent=result.method+' · '+result.pages+' page(s) · aucun envoi du fichier';
  ocrAnalyse(result.text);
 }catch(e){
  if(run===ocrGeneration){
   const messages={taille_fichier:'Fichier vide ou supérieur à 15 Mo.',format_refuse:'Format non pris en charge : PDF, JPG, PNG, WebP ou TXT.',trop_de_pages:'PDF supérieur à 10 pages : fractionnez-le.',image_trop_grande:'Image trop grande.',annule:'Lecture interrompue ; réessayez avec un document plus court.',assets_ocr_absents:'Moteur OCR indisponible sur cette version : construction des assets requise.'};
   $('ocrMeta').textContent=messages[e?.code]||'Lecture impossible. Vérifiez le format ou collez le texte reconnu.';
  }
 }finally{
  clearTimeout(timer);
  if(run===ocrGeneration){ocrBusy=false;ocrController=null;$('ocrFile').disabled=false;$('ocrAnalyze').disabled=false;ocrShowMapping();}
 }
});
$('ocrAnalyze').onclick=()=>{if(ocrBusy)return;if(!ocrPinned)ocrSelectTarget(module,form);ocrAnalyse($('ocrText').value);};
$('ocrCancel').onclick=()=>{ocrReset();ocrPinned=false;ocrSelectTarget(module,form);};
$('ocrApprove').onclick=()=>{
 if(!ocrExtracted||ocrBusy)return;
 const target=ocrTarget();if(!target)return;
 const result=DIAVICIN_OCR.mapFields(ocrExtracted,fieldDefsFor(target.m,target.f));
 if(!result.mapped.length)return;
 if(window.DIAVICIN_USER&&!window.DIAVICIN_USER.permissions?.includes('create')){alert('Permission de création refusée.');return;}
 if($('dlg').open)return;
 module=target.m;form=target.f;page=0;render();openDialog(-1);
 const controls=Array.from($('fields').querySelectorAll('[name]'));
 for(const item of result.mapped){const el=controls.find(c=>c.name===item.target);if(el)el.value=item.value;}
 const status=controls.find(c=>c.name==='Statut');if(status)status.value='Brouillon';
 $('dlgSummary').textContent=result.mapped.length+' champ(s) prérempli(s) par OCR · Vérifiez et complétez avant enregistrement du brouillon.';
 // Ni sauvegarde ni audit du contenu reconnu. La soumission manuelle reste nécessaire.
 ocrReset();ocrPinned=false;ocrSelectTarget(module,form);
};

fetch('/api/gates').then(r=>r.json()).then(x=>$('gatesBadge').textContent='Pré-production NO-GO · '+x.ouvertes+' portes ouvertes').catch(()=>$('gatesBadge').textContent='Pré-production NO-GO');

// --- Sauvegarde/audit DIAVICIN (lot 11) ---
$('backupExport').onclick=async()=>{const p=await DIAVICIN_BACKUP.build(localStorage);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));
  a.download='diavicin-sauvegarde.json';a.click();$('backupMeta').textContent='Sauvegarde exportée : '+p.keys+' clés · SHA-256 '+p.sha256.slice(0,16)+'…';audit('backup_export',p.keys+' clés');};
$('backupImport').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;
  try{const p=JSON.parse(await f.text());const v=await DIAVICIN_BACKUP.verify(p);
    if(!v.ok){$('backupMeta').textContent='Import refusé : empreinte ou format invalide.';return;}
    if(!confirm('Restaurer '+v.keys+' clés ? Les saisies locales actuelles seront remplacées.'))return;
    const n=DIAVICIN_BACKUP.restore(localStorage,p);audit('backup_import',n+' clés');
    $('backupMeta').textContent='Restauration terminée : '+n+' clés.';render();
  }catch{$('backupMeta').textContent='Import refusé : fichier illisible.';}});
$('auditBtn').onclick=()=>{let a=[];try{const v=JSON.parse(localStorage.getItem('diavicin:audit')||'[]');if(Array.isArray(v))a=v.filter(isRecord)}catch{}
  $('auditView').innerHTML=a.length?'<div class="tablewrap"><table><caption class="sr">Journal d’audit local</caption><thead><tr><th>Date</th><th>Action</th><th>Détail</th><th>Par</th></tr></thead><tbody>'
   +a.slice(0,50).map(x=>`<tr><td>${esc(x.at)}</td><td>${esc(x.action)}</td><td>${esc(x.module||'')} ${esc(x.form||'')} ${esc(x.detail||'')}</td><td>${esc(x.by)}</td></tr>`).join('')+'</tbody></table></div>'
   :'<p class="hint">Journal vide.</p>';};

$('sortSel').onchange=()=>{page=0;render()};
$('batchSubmit').onclick=()=>{const rows=load(),q=$('filter').value.toLowerCase(),st=$('statusFilter').value;let n=0;const me=window.DIAVICIN_USER?.email||'local';
  for(const r of rows){if((!st||r.Statut===st)&&JSON.stringify(r).toLowerCase().includes(q)&&['Brouillon','Rejeté'].includes(r.Statut)){const from=r.Statut;r.Statut='En attente validation';
    r._version=(r._version||1)+1;r._updatedAt=new Date().toISOString();
    r._history=[...(Array.isArray(r._history)?r._history:[]),{action:'submit',from,to:r.Statut,by:me,reason:'lot filtré',at:r._updatedAt}];n++;}}
  if(n){save(rows);audit('batch_submit',n+' lignes');}alert(n?n+' ligne(s) filtrée(s) soumise(s) à validation.':'Aucune ligne brouillon/rejetée dans la sélection filtrée.');render();};

// --- Import CSV DIAVICIN (lot 13) ---
let csvPlan=null;
$('csvFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;
  const parsed=DIAVICIN_CSV.parseCsv(await f.text());
  csvPlan=DIAVICIN_CSV.planImport(parsed.records,load().map(r=>r.Référence));
  $('csvPreview').innerHTML='<p class="hint">'+csvPlan.ok.length+' ligne(s) importable(s) dans « '+esc(form)+' »'
    +(csvPlan.duplicates.length?' · doublons bloquants : '+esc(csvPlan.duplicates.join(', ')):'')
    +(parsed.errors.length?' · erreurs : '+esc(parsed.errors.join(' · ')):'')+'</p>'
    +(csvPlan.ok.length?'<div class="tablewrap"><table><caption class="sr">Aperçu import CSV</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Statut</th></tr></thead><tbody>'
      +csvPlan.ok.slice(0,50).map(r=>`<tr><td>${esc(r.Référence)}</td><td>${esc(r.Libellé)}</td><td>${esc(r.Statut)}</td></tr>`).join('')+'</tbody></table></div>':'');
  $('csvApprove').disabled=!csvPlan.ok.length||csvPlan.blocked;audit('csv_preview',csvPlan.ok.length+' ok');});
$('csvCancel').onclick=()=>{csvPlan=null;$('csvFile').value='';$('csvPreview').innerHTML='';$('csvApprove').disabled=true;audit('csv_cancel','');};
$('csvApprove').onclick=()=>{if(!csvPlan||csvPlan.blocked)return;const rows=load();const me=window.DIAVICIN_USER?.email||'local';
  for(const r of csvPlan.ok){r._createdAt=new Date().toISOString();r._createdBy=me;r._role=$('role').value;r._version=1;
    r._history=[{action:'csv_import',to:r.Statut,by:me,at:r._createdAt}];rows.unshift(r);}
  save(rows);audit('csv_import',csvPlan.ok.length+' lignes');csvPlan=null;$('csvFile').value='';$('csvPreview').innerHTML='';$('csvApprove').disabled=true;render();};

// --- Agenda/relances DIAVICIN (lot 14) ---
function renderAgenda(){if(!window.DIAVICIN_AGENDA||!$('agendaView'))return;
  const b=DIAVICIN_AGENDA.build(allEntries());
  const sec=(title,items)=>items.length?'<h4>'+esc(title)+' ('+items.length+')</h4><div class="tablewrap"><table><caption class="sr">'+esc(title)+'</caption><thead><tr><th>Échéance</th><th>Référence</th><th>Libellé</th><th>Responsable</th><th>Statut</th><th>Relance</th></tr></thead><tbody>'
    +items.map((it,i)=>`<tr><td>${esc(it.echeance)}</td><td>${esc(it.reference)}</td><td>${esc(it.libelle)}</td><td>${esc(it.responsable)}</td><td>${esc(it.statut)}</td><td><button type="button" class="secondary" data-relance="${esc(title)}:${i}">Copier</button></td></tr>`).join('')+'</tbody></table></div>':'';
  $('agendaView').innerHTML=b.total?sec('En retard',b.retard)+sec("Aujourd'hui",b.aujourdhui)+sec('Sous 7 jours',b.semaine)+sec('Sous 30 jours',b.mois)
    :'<p class="hint">Aucune échéance ouverte sous 30 jours dans vos saisies.</p>';
  const map={'En retard':b.retard,"Aujourd'hui":b.aujourdhui,'Sous 7 jours':b.semaine,'Sous 30 jours':b.mois};
  document.querySelectorAll('[data-relance]').forEach(btn=>btn.onclick=async()=>{const [t,i]=btn.dataset.relance.split(':');
    const txt=DIAVICIN_AGENDA.relanceText(map[t][+i]);
    try{await navigator.clipboard.writeText(txt);btn.textContent='Copié'}catch{prompt('Texte de relance :',txt)}
    audit('relance_copy',map[t][+i].reference);});}
$('agendaBtn').onclick=()=>{renderAgenda();audit('agenda_refresh','');};
const _renderAgendaOrig=render;render=function(){_renderAgendaOrig();renderAgenda();};renderAgenda();

// --- Rapport DIAVICIN (lot 15) ---
$('reportBtn').onclick=()=>{const s=DIAVICIN_REPORT.summarize(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('reportView').innerHTML='<p class="hint">Généré le '+esc(new Date().toLocaleString('fr-MA'))+' · '+s.total+' ligne(s) · TTC total '+esc(fmt(s.ttcCents))+' · TTC validé/clôturé '+esc(fmt(s.validatedCents))+'</p>'
   +(s.modules.length?'<div class="tablewrap"><table><caption class="sr">Synthèse par module</caption><thead><tr><th>Module</th><th>Lignes</th><th>En attente</th><th>TTC</th></tr></thead><tbody>'
     +s.modules.map(m=>`<tr><td>${esc(m.module)}</td><td>${m.total}</td><td>${m.pending}</td><td>${esc(fmt(m.ttcCents))}</td></tr>`).join('')+'</tbody></table></div>'
     +'<p class="hint">Statuts : '+Object.entries(s.byStatus).map(([k,v])=>esc(k)+' '+v).join(' · ')+'</p>'
     :'<p class="hint">Aucune saisie : rapport à zéro.</p>');
  audit('report_generate',s.total+' lignes');};
$('printBtn').onclick=()=>{audit('report_print','');window.print();};

// --- Palette/favoris DIAVICIN (lot 16) ---
const favKey='diavicin:favorites';
const loadFav=()=>{try{const v=JSON.parse(localStorage.getItem(favKey)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return[]}};
function renderFav(){const fav=loadFav();
  $('favorites').innerHTML=fav.length?'<p class="hint">Favoris</p>'+fav.map(k=>{const [mid,f]=k.split('|');
    const m=C.modules.find(x=>x.id===mid);return m?`<button type="button" class="secondary" data-fav="${esc(k)}">${esc(m.name)} › ${esc(f)}</button>`:''}).join(''):'';
  document.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{const [mid,f]=b.dataset.fav.split('|');
    module=C.modules.find(x=>x.id===mid);form=f;render();});}
function openPalette(){$('paletteDlg').showModal();$('paletteInput').value='';renderPalette('');$('paletteInput').focus();}
function renderPalette(q){const res=DIAVICIN_PALETTE.search(C,q,20);const fav=loadFav();
  $('paletteResults').innerHTML=res.length?res.map((r,i)=>`<div class="row"><button type="button" class="secondary" data-pal="${i}">${esc(r.label)}</button><button type="button" class="secondary" data-favtoggle="${i}" aria-label="Favori">${fav.includes(r.moduleId+'|'+r.form)?'★':'☆'}</button></div>`).join('')
   :'<p class="hint">Aucun résultat.</p>';
  document.querySelectorAll('[data-pal]').forEach(b=>b.onclick=()=>{const r=res[+b.dataset.pal];
    module=C.modules.find(x=>x.id===r.moduleId);form=r.form;$('paletteDlg').close();render();audit('palette_open',r.label);});
  document.querySelectorAll('[data-favtoggle]').forEach(b=>b.onclick=()=>{const r=res[+b.dataset.favtoggle];
    localStorage.setItem(favKey,JSON.stringify(DIAVICIN_PALETTE.toggleFavorite(loadFav(),r.moduleId,r.form)));
    renderFav();renderPalette($('paletteInput').value);});}
$('paletteBtn').onclick=openPalette;
$('paletteClose').onclick=()=>$('paletteDlg').close();
$('paletteInput').addEventListener('input',e=>renderPalette(e.target.value));
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();}});
renderFav();

// --- Alertes DIAVICIN (lot 17) ---
function renderAlerts(){if(!window.DIAVICIN_ALERTS||!$('alertsView'))return;
  const out=DIAVICIN_ALERTS.build(allEntries());
  $('alertsNote').textContent=out.total?(out.critiques+' critique(s) · '+out.hautes+' haute(s) · '+out.total+' au total'):'Aucune alerte sur vos saisies';
  $('alertsView').innerHTML=out.total?'<div class="tablewrap"><table><caption class="sr">Alertes</caption><thead><tr><th>Niveau</th><th>Alerte</th><th>Référence</th><th>Libellé</th><th>Module</th><th>Statut</th></tr></thead><tbody>'
    +out.alerts.slice(0,50).map(a=>`<tr><td>${esc(a.level)}</td><td>${esc(a.message)}</td><td>${esc(a.reference)}</td><td>${esc(a.libelle)}</td><td>${esc(a.module)}</td><td>${esc(a.statut)}</td></tr>`).join('')
    +'</tbody></table></div>':'<p class="hint">Rien à signaler : ni retard, ni validation en attente, ni doublon, ni champ clé manquant.</p>';}
const _renderAlertsOrig=render;render=function(){_renderAlertsOrig();renderAlerts();};renderAlerts();

// --- Kanban DIAVICIN (lot 18) ---
function renderKanban(){if(!window.DIAVICIN_KANBAN||!$('kanbanView'))return;
  const b=DIAVICIN_KANBAN.board(allEntries(),C.statuses);const fmt=DIAVICIN_KPI.fmtMad;
  $('kanbanView').innerHTML=b.total?'<div class="tablewrap"><table><caption class="sr">Kanban par statut</caption><thead><tr><th>Statut</th><th>Lignes</th><th>TTC</th><th>Cartes (échéance proche d’abord)</th></tr></thead><tbody>'
    +b.columns.map(c=>`<tr><td>${esc(c.status)}</td><td>${c.cards.length}</td><td>${esc(fmt(c.ttcCents))}</td><td>${c.cards.slice(0,20).map(x=>esc(x.reference)+' — '+esc(x.libelle)+(x.echeance?' · '+esc(x.echeance):'')).join('<br>')||'—'}</td></tr>`).join('')
    +'</tbody></table></div>':'<p class="hint">Aucune saisie : colonnes vides.</p>';}
const _renderKanbanOrig=render;render=function(){_renderKanbanOrig();renderKanban();};renderKanban();

// --- Trésorerie DIAVICIN (lot 19) ---
function renderTreasury(){if(!window.DIAVICIN_TREASURY||!$('treasuryView'))return;
  const f=DIAVICIN_TREASURY.forecast(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  const active=f.rows.filter(r=>r.lignes);
  $('treasuryView').innerHTML=active.length?'<p class="hint">Entrées '+esc(fmt(f.totalEntreesCents))+' · Sorties '+esc(fmt(f.totalSortiesCents))+' · Non classé '+esc(fmt(f.totalInconnuCents))+'</p>'
    +'<div class="tablewrap"><table><caption class="sr">Trésorerie 13 semaines</caption><thead><tr><th>Période</th><th>Entrées</th><th>Sorties</th><th>Net</th><th>Cumul prévisionnel</th><th>Lignes</th></tr></thead><tbody>'
    +active.map(r=>`<tr><td>${esc(r.semaine)}</td><td>${esc(fmt(r.entreesCents))}</td><td>${esc(fmt(r.sortiesCents))}</td><td>${esc(fmt(r.netCents))}</td><td>${esc(fmt(r.cumulCents))}</td><td>${r.lignes}</td></tr>`).join('')
    +'</tbody></table></div>':'<p class="hint">Aucune échéance datée : prévisionnel à zéro.</p>';}
const _renderTreasuryOrig=render;render=function(){_renderTreasuryOrig();renderTreasury();};renderTreasury();

// --- Qualité DIAVICIN (lot 20) ---
function renderQuality(){if(!window.DIAVICIN_QUALITY||!$('qualityView'))return;
  const q=DIAVICIN_QUALITY.audit(allEntries());
  $('qualityNote').textContent=q.total?('Score '+q.score+' % · '+q.passed+'/'+q.checks+' contrôles réussis'):'Aucune saisie à contrôler';
  $('qualityView').innerHTML=q.issues.length?'<div class="tablewrap"><table><caption class="sr">Anomalies qualité</caption><thead><tr><th>Référence</th><th>Contrôle</th><th>Anomalie</th><th>Module</th></tr></thead><tbody>'
    +q.issues.slice(0,50).map(i=>`<tr><td>${esc(i.reference)}</td><td>${esc(i.type)}</td><td>${esc(i.message)}</td><td>${esc(i.module)}</td></tr>`).join('')
    +'</tbody></table></div>':'<p class="hint">Aucune anomalie détectée par les contrôles automatiques.</p>';}
const _renderQualityOrig=render;render=function(){_renderQualityOrig();renderQuality();};renderQuality();

// --- Recherche globale DIAVICIN (lot 21) ---
function renderGlobalSearch(){if(!window.DIAVICIN_SEARCH||!$('globalSearchView'))return;
  const q=$('globalSearch')?.value||'';const out=DIAVICIN_SEARCH.search(allEntries(),q);
  $('globalSearchNote').textContent=q.trim()?(out.total+' résultat(s)'+(out.total>out.results.length?' · '+out.results.length+' affichés':'')):'';
  $('globalSearchView').innerHTML=!q.trim()?'<p class="hint">Tapez pour chercher dans tous les modules et formulaires.</p>'
    :out.results.length?'<div class="tablewrap"><table><caption class="sr">Résultats recherche globale</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Responsable</th><th>Statut</th><th>Module</th><th>Formulaire</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.results.map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.libelle)}</td><td>${esc(x.responsable)}</td><td>${esc(x.statut)}</td><td>${esc(x.module)}</td><td>${esc(x.form)}</td><td>${esc(x.echeance)}</td><td>${esc(x.ttc)}</td></tr>`).join('')
    +'</tbody></table></div>':'<p class="hint">Aucun résultat pour cette recherche.</p>';}
$('globalSearch')?.addEventListener('input',renderGlobalSearch);
const _renderSearchOrig=render;render=function(){_renderSearchOrig();renderGlobalSearch();};

// --- Échéancier VEFA DIAVICIN (lot 22) ---
function renderSchedule(){if(!window.DIAVICIN_SCHEDULE||!$('schedView'))return;
  const jalons=($('schedJalons')?.value||'').split(';').map(x=>{const [label,pct]=x.split(':');return{label:(label||'').trim(),pct:parseFloat(pct)}}).filter(j=>j.label);
  const out=DIAVICIN_SCHEDULE.build($('schedTotal')?.value,jalons);const fmt=DIAVICIN_KPI.fmtMad;
  $('schedView').innerHTML=out.errors.length?'<p class="hint">'+out.errors.map(esc).join(' · ')+'</p>'
    :'<div class="tablewrap"><table><caption class="sr">Échéancier appels de fonds</caption><thead><tr><th>Jalon</th><th>%</th><th>Appel</th><th>Cumul</th><th>Reste</th></tr></thead><tbody>'
    +out.rows.map(r=>`<tr><td>${esc(r.label)}</td><td>${esc(r.pct)} %</td><td>${esc(fmt(r.cents))}</td><td>${esc(fmt(r.cumulCents))}</td><td>${esc(fmt(r.resteCents))}</td></tr>`).join('')
    +'</tbody></table></div>';}
$('schedBtn')?.addEventListener('click',renderSchedule);
$('schedTotal')?.addEventListener('input',renderSchedule);
$('schedJalons')?.addEventListener('input',renderSchedule);

// --- Matrice postes DIAVICIN (lot 23) ---
function renderRoles(){if(!window.DIAVICIN_ROLES||!$('rolesView'))return;
  const m=DIAVICIN_ROLES.matrix(C.roles,C.modules);
  const name=id=>C.modules.find(x=>x.id===id)?.name||id;
  $('rolesView').innerHTML='<div class="tablewrap"><table><caption class="sr">Matrice postes modules</caption><thead><tr><th>Poste</th><th>Modules suggérés</th><th>Accès</th></tr></thead><tbody>'
    +m.map(x=>`<tr><td>${esc(x.role)}</td><td>${x.modules.map(id=>esc(name(id))).join(' · ')}</td><td>${x.count}/${x.total}</td></tr>`).join('')
    +'</tbody></table></div>';}
renderRoles();

// --- Export global DIAVICIN (lot 24) ---
$('exportAllBtn')?.addEventListener('click',()=>{if(!window.DIAVICIN_EXPORTALL)return;
  const out=DIAVICIN_EXPORTALL.build(allEntries());
  const url=URL.createObjectURL(new Blob([out.csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='diavicin-export-global.csv';a.click();
  URL.revokeObjectURL(url);audit('export_global',out.rows+' lignes');
  if($('exportAllNote'))$('exportAllNote').textContent=out.rows+' ligne(s) exportée(s), '+out.columns+' colonnes';});


// --- Anti double-vente DIAVICIN (lot 25) ---
function renderStockGuard(){if(!window.DIAVICIN_STOCKGUARD||!$('stockGuardView'))return;
  const out=DIAVICIN_STOCKGUARD.build(allEntries());
  $('stockGuardNote').textContent=out.conflictCount?(out.conflictCount+' conflit(s) à arbitrer'):'Aucun conflit détecté';
  $('stockGuardView').innerHTML=out.conflicts.length?'<div class="tablewrap"><table><caption class="sr">Conflits de lot</caption><thead><tr><th>Lot / TF</th><th>Lignes actives en conflit</th></tr></thead><tbody>'
    +out.conflicts.map(c=>`<tr><td>${esc(c.key)}</td><td>${c.rows.map(x=>esc(x.reference)+' — '+esc(x.libelle)+' · '+esc(x.statut)+' · '+esc(x.form)).join('<br>')}</td></tr>`).join('')
    +'</tbody></table></div><p class="hint">Signalement lecture seule : arbitrez dans les formulaires concernés, aucune annulation automatique.</p>'
    :'<p class="hint">Aucun lot actif réservé/optionné deux fois dans vos saisies'+(out.ignoredNoKey?' · '+out.ignoredNoKey+' ligne(s) sans Lot/TF non contrôlable(s)':'')+'.</p>';}
const _renderStockGuardOrig=render;render=function(){_renderStockGuardOrig();renderStockGuard();};renderStockGuard();


// --- Aperçu écritures comptables DIAVICIN (lot 26) ---
function renderAccounting(){if(!window.DIAVICIN_ACCOUNTING||!$('accountingView'))return;
  const out=DIAVICIN_ACCOUNTING.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('accountingNote').textContent=out.lines.length?((out.balanced?'Équilibré':'Déséquilibre')+' · débit '+fmt(out.debitCents)+' · crédit '+fmt(out.creditCents)):'Aucune ligne validée avec montant';
  $('accountingView').innerHTML=out.lines.length?'<div class="tablewrap"><table><caption class="sr">Aperçu écritures</caption><thead><tr><th>Référence</th><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead><tbody>'
    +out.lines.slice(0,100).map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.compte)}</td><td>${esc(x.libelle)}</td><td>${x.debitCents?esc(fmt(x.debitCents)):'—'}</td><td>${x.creditCents?esc(fmt(x.creditCents)):'—'}</td></tr>`).join('')
    +'</tbody></table></div><p class="hint">Aperçu lecture seule, comptes par défaut à valider par la société ; aucune écriture comptable automatique.</p>'
    :'<p class="hint">Validez une saisie avec HT/TVA/TTC pour générer le plan d’écriture.</p>';}
const _renderAccountingOrig=render;render=function(){_renderAccountingOrig();renderAccounting();};renderAccounting();


// --- Suivi chantier DIAVICIN (lot 27) ---
function renderChantier(){if(!window.DIAVICIN_CHANTIER||!$('chantierView'))return;
  const out=DIAVICIN_CHANTIER.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('chantierNote').textContent=out.rows.length?(out.reservesOverdue+' réserve(s) en retard'):'Aucune saisie chantier';
  $('chantierView').innerHTML=out.rows.length?'<div class="kpis"><div><b>'+esc(out.avancementPct===null?'nd':out.avancementPct+' %')+'</b><span>avancement pondéré</span></div><div><b>'+out.reservesOpen+'</b><span>réserves ouvertes</span></div><div><b>'+out.reservesOverdue+'</b><span>réserves en retard</span></div><div><b>'+esc(fmt(out.retenueCents))+'</b><span>retenues garantie estimées</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Suivi chantier</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Formulaire</th><th>Statut</th><th>Avancement</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.libelle)}</td><td>${esc(x.form)}</td><td>${esc(x.statut)}</td><td>${x.avancement===null?'nd':esc(x.avancement)+' %'}</td><td>${esc(x.echeance)}</td><td>${esc(fmt(x.ttcCents))}</td></tr>`).join('')
    +'</tbody></table></div>':'<p class="hint">Saisissez situations travaux et réserves pour suivre avancement et levées.</p>';}
const _renderChantierOrig=render;render=function(){_renderChantierOrig();renderChantier();};renderChantier();


// --- Pipeline CRM DIAVICIN (lot 28) ---
function renderCrm(){if(!window.DIAVICIN_CRM||!$('crmView'))return;
  const out=DIAVICIN_CRM.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('crmNote').textContent=out.total?(out.overdue+' relance(s) en retard · conversion '+(out.conversionPct===null?'nd':out.conversionPct+' %')):'Aucune saisie CRM';
  $('crmView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.stages).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.budgetCents))+'</b><span>budget/TTC pipeline</span></div></div>'
    +'<p class="hint">Sources : '+Object.entries(out.sources).map(([k,v])=>esc(k)+' ('+v+')').join(' · ')+'</p>'
    +'<div class="tablewrap"><table><caption class="sr">Pipeline CRM</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Étape</th><th>Statut</th><th>Échéance</th><th>Budget/TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.libelle)}</td><td>${esc(x.stage)}</td><td>${esc(x.statut)}</td><td>${esc(x.echeance)}${x.overdue?' ⚠':''}</td><td>${esc(fmt(x.budgetCents))}</td></tr>`).join('')
    +'</tbody></table></div>':'<p class="hint">Saisissez prospects, visites, offres et réservations pour suivre le pipeline.</p>';}
const _renderCrmOrig=render;render=function(){_renderCrmOrig();renderCrm();};renderCrm();

// --- RH / Paie — effectif, contrats, congés, masse salariale DIAVICIN (lot 29) ---
function renderHr(){if(!window.DIAVICIN_HR||!$(' rhView'.trim()))return;
  const out=DIAVICIN_HR.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('rhNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('rhView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.grossCents))+'</b><span>salaire brut saisi</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">RH / Paie — effectif, contrats, congés, masse salariale</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.libelle)}</td><td>${esc(x.kind)}</td><td>${esc(x.statut)}</td><td>${esc(x.echeance)}${x.overdue?' ⚠':''}</td><td>${esc(fmt(x.ttcCents||0))}</td></tr>`).join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderHrOrig=render;render=function(){_renderHrOrig();renderHr();};renderHr();

// --- Locatif / Syndic — loyers, dépôts, impayés, charges DIAVICIN (lot 30) ---
function renderRental(){if(!window.DIAVICIN_RENTAL||!$(' rentalView'.trim()))return;
  const out=DIAVICIN_RENTAL.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('rentalNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('rentalView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.rentCents))+'</b><span>loyers mensuels saisis</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Locatif / Syndic — loyers, dépôts, impayés, charges</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.libelle)}</td><td>${esc(x.kind)}</td><td>${esc(x.statut)}</td><td>${esc(x.echeance)}${x.overdue?' ⚠':''}</td><td>${esc(fmt(x.ttcCents||0))}</td></tr>`).join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderRentalOrig=render;render=function(){_renderRentalOrig();renderRental();};renderRental();

// --- Achats / Stocks — commandes, réceptions, fournisseurs DIAVICIN (lot 31) ---
function renderProcurement(){if(!window.DIAVICIN_PROCUREMENT||!$(' procurementView'.trim()))return;
  const out=DIAVICIN_PROCUREMENT.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('procurementNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('procurementView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC achats/stocks</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Achats / Stocks — commandes, réceptions, fournisseurs</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.libelle)}</td><td>${esc(x.kind)}</td><td>${esc(x.statut)}</td><td>${esc(x.echeance)}${x.overdue?' ⚠':''}</td><td>${esc(fmt(x.ttcCents||0))}</td></tr>`).join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderProcurementOrig=render;render=function(){_renderProcurementOrig();renderProcurement();};renderProcurement();

// --- Fiscal / Banque — échéances, rapprochement, écarts DIAVICIN (lot 32) ---
function renderFiscalBank(){if(!window.DIAVICIN_FISCALBANK||!$(' fiscalBankView'.trim()))return;
  const out=DIAVICIN_FISCALBANK.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('fiscalBankNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('fiscalBankView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.pendingCents))+'</b><span>TTC en attente</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Fiscal / Banque — échéances, rapprochement, écarts</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>`<tr><td>${esc(x.reference)}</td><td>${esc(x.libelle)}</td><td>${esc(x.kind)}</td><td>${esc(x.statut)}</td><td>${esc(x.echeance)}${x.overdue?' ⚠':''}</td><td>${esc(fmt(x.ttcCents||0))}</td></tr>`).join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderFiscalBankOrig=render;render=function(){_renderFiscalBankOrig();renderFiscalBank();};renderFiscalBank();

// --- Foncier / Projets / Stock — terrains, programmes, lots DIAVICIN (lot 33) ---
function renderLandStock(){if(!window.DIAVICIN_LANDSTOCK||!$(' landStockView'.trim()))return;
  const out=DIAVICIN_LANDSTOCK.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('landStockNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('landStockView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC foncier/projets/stock</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Foncier / Projets / Stock — terrains, programmes, lots</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderLandStockOrig=render;render=function(){_renderrenderLandStockOrig();renderLandStock();};renderLandStock();

// --- Ventes VEFA / Actes — réservations, appels, notaire, contentieux DIAVICIN (lot 34) ---
function renderSalesLegal(){if(!window.DIAVICIN_SALESLEGAL||!$(' salesLegalView'.trim()))return;
  const out=DIAVICIN_SALESLEGAL.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('salesLegalNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('salesLegalView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC ventes/actes</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Ventes VEFA / Actes — réservations, appels, notaire, contentieux</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderSalesLegalOrig=render;render=function(){_renderrenderSalesLegalOrig();renderSalesLegal();};renderSalesLegal();

// --- SAV / Qualité — tickets, garanties, non-conformités, audits DIAVICIN (lot 35) ---
function renderSavQuality(){if(!window.DIAVICIN_SAVQUALITY||!$(' savQualityView'.trim()))return;
  const out=DIAVICIN_SAVQUALITY.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('savQualityNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('savQualityView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC SAV/qualité</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">SAV / Qualité — tickets, garanties, non-conformités, audits</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderSavQualityOrig=render;render=function(){_renderrenderSavQualityOrig();renderSavQuality();};renderSavQuality();

// --- GED / Immobilisations / Contrôle — documents, actifs, écarts DIAVICIN (lot 36) ---
function renderGedAssets(){if(!window.DIAVICIN_GEDASSETS||!$(' gedAssetsView'.trim()))return;
  const out=DIAVICIN_GEDASSETS.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('gedAssetsNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('gedAssetsView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC documents/actifs/contrôle</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">GED / Immobilisations / Contrôle — documents, actifs, écarts</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderGedAssetsOrig=render;render=function(){_renderrenderGedAssetsOrig();renderGedAssets();};renderGedAssets();

// --- Direction / BI — objectifs, risques, ratios, budgets vs réel DIAVICIN (lot 37) ---
function renderDirectionbi(){if(!window.DIAVICIN_DIRECTIONBI||!$(' directionbiView'.trim()))return;
  const out=DIAVICIN_DIRECTIONBI.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('directionbiNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('directionbiView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC direction/BI</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Direction / BI — objectifs, risques, ratios, budgets vs réel</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderDirectionbiOrig=render;render=function(){_renderrenderDirectionbiOrig();renderDirectionbi();};renderDirectionbi();

// --- Référentiels / Administration — tiers, sociétés, utilisateurs, paramètres DIAVICIN (lot 38) ---
function renderRefadmin(){if(!window.DIAVICIN_REFADMIN||!$(' refadminView'.trim()))return;
  const out=DIAVICIN_REFADMIN.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('refadminNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('refadminView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC référentiels/admin</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Référentiels / Administration — tiers, sociétés, utilisateurs, paramètres</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderRefadminOrig=render;render=function(){_renderrenderRefadminOrig();renderRefadmin();};renderRefadmin();

// --- Workflows / Portails — approbations, délégations, demandes externes DIAVICIN (lot 39) ---
function renderFlowportals(){if(!window.DIAVICIN_FLOWPORTALS||!$(' flowportalsView'.trim()))return;
  const out=DIAVICIN_FLOWPORTALS.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('flowportalsNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('flowportalsView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC workflows/portails</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Workflows / Portails — approbations, délégations, demandes externes</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderFlowportalsOrig=render;render=function(){_renderrenderFlowportalsOrig();renderFlowportals();};renderFlowportals();

// --- SaaS / Supervision — tenants, licences, support, consommation DIAVICIN (lot 40) ---
function renderSaasops(){if(!window.DIAVICIN_SAASOPS||!$(' saasopsView'.trim()))return;
  const out=DIAVICIN_SAASOPS.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('saasopsNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('saasopsView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC SaaS/supervision</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">SaaS / Supervision — tenants, licences, support, consommation</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderSaasopsOrig=render;render=function(){_renderrenderSaasopsOrig();renderSaasops();};renderSaasops();

// --- Audit interne / Conformité — risques, audits, journal, sauvegardes DIAVICIN (lot 41) ---
function renderAuditconform(){if(!window.DIAVICIN_AUDITCONFORM||!$(' auditconformView'.trim()))return;
  const out=DIAVICIN_AUDITCONFORM.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('auditconformNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('auditconformView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC audit/conformité</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Audit interne / Conformité — risques, audits, journal, sauvegardes</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderAuditconformOrig=render;render=function(){_renderrenderAuditconformOrig();renderAuditconform();};renderAuditconform();

// --- Juridique / Assurances — contentieux, assurances, CNDP, contrats DIAVICIN (lot 42) ---
function renderLegalrisk(){if(!window.DIAVICIN_LEGALRISK||!$(' legalriskView'.trim()))return;
  const out=DIAVICIN_LEGALRISK.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('legalriskNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('legalriskView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC juridique/assurances</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Juridique / Assurances — contentieux, assurances, CNDP, contrats</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderLegalriskOrig=render;render=function(){_renderrenderLegalriskOrig();renderLegalrisk();};renderLegalrisk();

// --- Marketing / Vitrine — prix, offres, vitrine, satisfaction DIAVICIN (lot 43) ---
function renderMarketing(){if(!window.DIAVICIN_MARKETING||!$(' marketingView'.trim()))return;
  const out=DIAVICIN_MARKETING.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('marketingNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('marketingView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC marketing/vitrine</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Marketing / Vitrine — prix, offres, vitrine, satisfaction</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderMarketingOrig=render;render=function(){_renderrenderMarketingOrig();renderMarketing();};renderMarketing();

// --- Logistique / Magasin — mouvements, transferts, alertes, outillage DIAVICIN (lot 44) ---
function renderLogistics(){if(!window.DIAVICIN_LOGISTICS||!$(' logisticsView'.trim()))return;
  const out=DIAVICIN_LOGISTICS.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('logisticsNote').textContent=out.total?(out.overdue+' échéance(s) en retard'):'Aucune saisie';
  $('logisticsView').innerHTML=out.total?'<div class="kpis">'+Object.entries(out.counts).map(([k,v])=>'<div><b>'+v+'</b><span>'+esc(k)+'</span></div>').join('')+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>TTC logistique/magasin</span></div></div>'
    +'<div class="tablewrap"><table><caption class="sr">Logistique / Magasin — mouvements, transferts, alertes, outillage</caption><thead><tr><th>Référence</th><th>Libellé</th><th>Type</th><th>Statut</th><th>Échéance</th><th>TTC</th></tr></thead><tbody>'
    +out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.statut)+'</td><td>'+esc(x.echeance)+(x.overdue?' ⚠':'')+'</td><td>'+esc(fmt(x.ttcCents||0))+'</td></tr>').join('')
    +'</tbody></table></div><p class="hint">Lecture seule depuis vos saisies ; aucun taux, solde ou règle inventé.</p>'
    :'<p class="hint">Saisissez les formulaires concernés pour alimenter cette vue.</p>';}
const _renderrenderLogisticsOrig=render;render=function(){_renderrenderLogisticsOrig();renderLogistics();};renderLogistics();

// --- Dictionnaire KPI 192 — 15 domaines, 21 champs par KPI DIAVICIN (lot 45) ---
function renderKpidict(){if(!window.DIAVICIN_KPIDICT||!$(' kpidictView'.trim()))return;
  const out=DIAVICIN_KPIDICT.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('kpidictNote').textContent=out.total+' KPI / '+out.domains+' domaines — seuils à valider par la société';
  $('kpidictView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>KPI</span></div>'+'<div><b>'+esc(out.domains)+'</b><span>domaines</span></div>'+'<div><b>'+esc(out.fields)+'</b><span>champs / KPI</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Code</th><th>Domaine</th><th>KPI</th><th>Statut</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.code)+'</td><td>'+esc(x.domaine)+'</td><td>'+esc(x.nom)+'</td><td>'+esc(x.statut)+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Définitions, formules et seuils à valider par la société ; aucun seuil imposé.</p>';}
const _renderKpidictOrig=render;render=function(){_renderKpidictOrig();renderKpidict();};renderKpidict();

// --- Notifications — file de relances (envoi manuel) DIAVICIN (lot 46) ---
function renderOutbox(){if(!window.DIAVICIN_OUTBOX||!$(' outboxView'.trim()))return;
  const out=DIAVICIN_OUTBOX.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('outboxNote').textContent=out.total?(out.hautes+' priorité haute'):'Aucune relance';
  $('outboxView').innerHTML=out.total?'<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>relances en file</span></div>'+'<div><b>'+esc(out.hautes)+'</b><span>priorité haute</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Type</th><th>Référence</th><th>Libellé</th><th>Échéance</th><th>Statut</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.type)+'</td><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.echeance)+'</td><td>'+esc(x.statut)+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Aucun envoi automatique : copiez le texte et envoyez par le canal choisi.</p>':'<p class="hint">Aucune relance depuis vos saisies.</p>';}
const _renderOutboxOrig=render;render=function(){_renderOutboxOrig();renderOutbox();};renderOutbox();

// --- Rapprochement bancaire — propositions scorées à valider DIAVICIN (lot 47) ---
function renderBankmatch(){if(!window.DIAVICIN_BANKMATCH||!$(' bankmatchView'.trim()))return;
  const out=DIAVICIN_BANKMATCH.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('bankmatchNote').textContent=out.proposals+' proposition(s) / '+out.bank+' ligne(s) relevé';
  $('bankmatchView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.bank)+'</b><span>lignes relevé</span></div>'+'<div><b>'+esc(out.book)+'</b><span>lignes comptables</span></div>'+'<div><b>'+esc(out.proposals)+'</b><span>propositions</span></div>'+'<div><b>'+esc(out.unmatchedBank)+'</b><span>relevé non rapproché</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Relevé</th><th>Comptable</th><th>Libellé</th><th>Score</th><th>Montant</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.bankRef)+'</td><td>'+esc(x.bookRef)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.score)+' %</td><td>'+esc(fmt(x.ttcCents))+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Propositions seulement : validation humaine, zéro lettrage automatique.</p>';}
const _renderBankmatchOrig=render;render=function(){_renderBankmatchOrig();renderBankmatch();};renderBankmatch();

// --- Dédoublonnage tiers — groupes suspects à vérifier DIAVICIN (lot 48) ---
function renderDedupe(){if(!window.DIAVICIN_DEDUPE||!$(' dedupeView'.trim()))return;
  const out=DIAVICIN_DEDUPE.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('dedupeNote').textContent=out.groups?out.groups+' groupe(s) suspect(s)':'Aucun doublon détecté';
  $('dedupeView').innerHTML=out.groups?'<div class="kpis">'+'<div><b>'+esc(out.groups)+'</b><span>groupes suspects</span></div>'+'<div><b>'+esc(out.concernes)+'</b><span>lignes concernées</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Critère</th><th>Valeur</th><th>Lignes</th><th>Membres</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.critere)+'</td><td>'+esc(x.valeur)+'</td><td>'+esc(x.count)+'</td><td>'+esc(x.membres)+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Signalement seulement : aucune fusion automatique.</p>':'<p class="hint">Aucun doublon tiers détecté dans vos saisies.</p>';}
const _renderDedupeOrig=render;render=function(){_renderDedupeOrig();renderDedupe();};renderDedupe();

// --- Crédits & séquestres — échéanciers paramétrés DIAVICIN (lot 49) ---
function renderCredit(){if(!window.DIAVICIN_CREDIT||!$(' creditView'.trim()))return;
  const out=DIAVICIN_CREDIT.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('creditNote').textContent=out.credits+' financement(s), '+out.sequestres+' séquestre(s) saisi(s)';
  $('creditView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.credits)+'</b><span>financements saisis</span></div>'+'<div><b>'+esc(out.sequestres)+'</b><span>séquestres saisis</span></div>'+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>séquestres TTC</span></div>'+'</div>'+'<p class="hint">Échéancier crédit et déblocage séquestre en centimes exacts, paramètres société ; ne remplace ni banque ni contrat.</p>';}
const _renderCreditOrig=render;render=function(){_renderCreditOrig();renderCredit();};renderCredit();

// --- Immobilisations — plans d’amortissement paramétrés DIAVICIN (lot 50) ---
function renderDepreciation(){if(!window.DIAVICIN_DEPRECIATION||!$(' depreciationView'.trim()))return;
  const out=DIAVICIN_DEPRECIATION.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('depreciationNote').textContent=out.actifs+' actif(s) saisi(s)';
  $('depreciationView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.actifs)+'</b><span>actifs saisis</span></div>'+'<div><b>'+esc(out.cessions)+'</b><span>cessions</span></div>'+'<div><b>'+esc(fmt(out.totalCents))+'</b><span>valeur saisie TTC</span></div>'+'</div>'+'<p class="hint">Linéaire/dégressif en centimes exacts ; durées et coefficients à valider par la société.</p>';}
const _renderDepreciationOrig=render;render=function(){_renderDepreciationOrig();renderDepreciation();};renderDepreciation();

// --- Paie — simulateur paramétré (à valider) DIAVICIN (lot 51) ---
function renderPayroll(){if(!window.DIAVICIN_PAYROLL||!$(' payrollView'.trim()))return;
  const out=DIAVICIN_PAYROLL.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('payrollNote').textContent=out.bulletins+' ligne(s) paie saisie(s)';
  $('payrollView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.bulletins)+'</b><span>lignes paie</span></div>'+'<div><b>'+esc(fmt(out.masseCents))+'</b><span>masse brute saisie</span></div>'+'</div>'+'<p class="hint">Cotisations, plafonds et tranches paramétrés par la société / expert paie ; aucun taux réglementaire imposé, pas un bulletin officiel.</p>';}
const _renderPayrollOrig=render;render=function(){_renderPayrollOrig();renderPayroll();};renderPayroll();

// --- Fiscalité TVA — synthèse de préparation DIAVICIN (lot 52) ---
function renderVat(){if(!window.DIAVICIN_VAT||!$(' vatView'.trim()))return;
  const out=DIAVICIN_VAT.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('vatNote').textContent='TVA à payer '+fmt(out.aPayerCents);
  $('vatView').innerHTML='<div class="kpis">'+'<div><b>'+esc(fmt(out.collecteeCents))+'</b><span>TVA collectée</span></div>'+'<div><b>'+esc(fmt(out.deductibleCents))+'</b><span>TVA déductible</span></div>'+'<div><b>'+esc(fmt(out.aPayerCents))+'</b><span>à payer</span></div>'+'<div><b>'+esc(fmt(out.creditAReporterCents))+'</b><span>crédit à reporter</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderVatOrig=render;render=function(){_renderVatOrig();renderVat();};renderVat();

// --- Planning / Gantt projets — phases et retards DIAVICIN (lot 53) ---
function renderGantt(){if(!window.DIAVICIN_GANTT||!$(' ganttView'.trim()))return;
  const out=DIAVICIN_GANTT.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('ganttNote').textContent=out.total?(out.late+' phase(s) en retard'):'Aucune phase saisie';
  $('ganttView').innerHTML=out.total?'<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>phases</span></div>'+'<div><b>'+esc(out.late)+'</b><span>en retard</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Référence</th><th>Libellé</th><th>Début</th><th>Fin</th><th>Avancement</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.debut)+'</td><td>'+esc(x.fin)+(x.retard?' ⚠':'')+'</td><td>'+esc(x.avancement)+' %</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Lecture seule depuis vos saisies.</p>':'<p class="hint">Saisissez phases/planning pour alimenter cette vue.</p>';}
const _renderGanttOrig=render;render=function(){_renderGanttOrig();renderGantt();};renderGantt();

// --- Budget programme — initial, engagé, facturé, payé DIAVICIN (lot 54) ---
function renderBudgetprog(){if(!window.DIAVICIN_BUDGETPROG||!$(' budgetprogView'.trim()))return;
  const out=DIAVICIN_BUDGETPROG.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('budgetprogNote').textContent='Engagé '+(out.tauxEngage===null?'nd':out.tauxEngage+' %');
  $('budgetprogView').innerHTML='<div class="kpis">'+'<div><b>'+esc(fmt(out.budgetTotalCents))+'</b><span>budget total</span></div>'+'<div><b>'+esc(fmt(out.engage))+'</b><span>engagé</span></div>'+'<div><b>'+esc(fmt(out.facture))+'</b><span>facturé</span></div>'+'<div><b>'+esc(fmt(out.paye))+'</b><span>payé</span></div>'+'<div><b>'+esc(fmt(out.restePayerCents))+'</b><span>reste à payer</span></div>'+'</div>'+'<p class="hint">Depuis vos saisies, centimes exacts.</p>';}
const _renderBudgetprogOrig=render;render=function(){_renderBudgetprogOrig();renderBudgetprog();};renderBudgetprog();

// --- Commissions commerciales — sur encaissé DIAVICIN (lot 55) ---
function renderCommissions(){if(!window.DIAVICIN_COMMISSIONS||!$(' commissionsView'.trim()))return;
  const out=DIAVICIN_COMMISSIONS.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('commissionsNote').textContent=fmt(out.encaisseCents)+' encaissé validé';
  $('commissionsView').innerHTML='<div class="kpis">'+'<div><b>'+esc(fmt(out.encaisseCents))+'</b><span>encaissé validé</span></div>'+'<div><b>'+esc(fmt(out.commissionCents))+'</b><span>commissions (taux paramétré)</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Commercial</th><th>Encaissé</th><th>Commission</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.commercial)+'</td><td>'+esc(fmt(x.encaisseCents))+'</td><td>'+esc(fmt(x.commissionCents))+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderCommissionsOrig=render;render=function(){_renderCommissionsOrig();renderCommissions();};renderCommissions();

// --- SAV — SLA et escalades DIAVICIN (lot 56) ---
function renderSla(){if(!window.DIAVICIN_SLA||!$(' slaView'.trim()))return;
  const out=DIAVICIN_SLA.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('slaNote').textContent=out.breaches+' dépassement(s) SLA';
  $('slaView').innerHTML=out.total?'<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>tickets ouverts</span></div>'+'<div><b>'+esc(out.breaches)+'</b><span>dépassements SLA</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Référence</th><th>Libellé</th><th>Priorité</th><th>Âge (j)</th><th>Escalade</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.priorite)+'</td><td>'+esc(x.ageJours)+'</td><td>'+esc(x.escalade)+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Délais par priorité paramétrables par la société.</p>':'<p class="hint">Aucun ticket ouvert.</p>';}
const _renderSlaOrig=render;render=function(){_renderSlaOrig();renderSla();};renderSla();

// --- Inventaire physique — écarts et valorisation CMP DIAVICIN (lot 57) ---
function renderInventory(){if(!window.DIAVICIN_INVENTORY||!$(' inventoryView'.trim()))return;
  const out=DIAVICIN_INVENTORY.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('inventoryNote').textContent=out.ecarts+' écart(s) détecté(s)';
  $('inventoryView').innerHTML=out.total?'<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>lignes inventaire</span></div>'+'<div><b>'+esc(out.ecarts)+'</b><span>écarts</span></div>'+'<div><b>'+esc(fmt(out.valeurCents))+'</b><span>valeur physique CMP</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Référence</th><th>Libellé</th><th>Théorique</th><th>Physique</th><th>Écart</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.theorique)+'</td><td>'+esc(x.physique)+'</td><td>'+esc(x.ecart)+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Écarts signalés, aucune régularisation automatique.</p>':'<p class="hint">Aucun inventaire saisi.</p>';}
const _renderInventoryOrig=render;render=function(){_renderInventoryOrig();renderInventory();};renderInventory();

// --- Achats — rapprochement 3-way commande/réception/facture DIAVICIN (lot 58) ---
function renderThreeway(){if(!window.DIAVICIN_THREEWAY||!$(' threewayView'.trim()))return;
  const out=DIAVICIN_THREEWAY.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('threewayNote').textContent=out.conformes+'/'+out.total+' conforme(s)';
  $('threewayView').innerHTML=out.total?'<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>dossiers</span></div>'+'<div><b>'+esc(out.conformes)+'</b><span>conformes</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Référence</th><th>Commande</th><th>Réception</th><th>Facture</th><th>Écart</th><th>Manquant</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(fmt(x.commande))+'</td><td>'+esc(fmt(x.reception))+'</td><td>'+esc(fmt(x.facture))+'</td><td>'+esc(fmt(x.ecartCents))+'</td><td>'+esc(x.manquant)+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Écarts signalés, validation humaine.</p>':'<p class="hint">Aucun dossier achat rapprochable.</p>';}
const _renderThreewayOrig=render;render=function(){_renderThreewayOrig();renderThreeway();};renderThreeway();

// --- Locatif — indexation, prorata, quittances DIAVICIN (lot 59) ---
function renderRentindex(){if(!window.DIAVICIN_RENTINDEX||!$(' rentindexView'.trim()))return;
  const out=DIAVICIN_RENTINDEX.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('rentindexNote').textContent=out.baux+' bail/baux saisi(s)';
  $('rentindexView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.baux)+'</b><span>baux saisis</span></div>'+'<div><b>'+esc(fmt(out.loyersCents))+'</b><span>loyers mensuels</span></div>'+'<div><b>'+esc(fmt(out.depotsCents))+'</b><span>dépôts de garantie</span></div>'+'</div>'+'<p class="hint">Indexation et prorata paramétrés, règles à valider par la société.</p>';}
const _renderRentindexOrig=render;render=function(){_renderRentindexOrig();renderRentindex();};renderRentindex();

// --- Syndic — répartition des charges par tantièmes DIAVICIN (lot 60) ---
function renderTantiemes(){if(!window.DIAVICIN_TANTIEMES||!$(' tantiemesView'.trim()))return;
  const out=DIAVICIN_TANTIEMES.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('tantiemesNote').textContent=fmt(out.chargesCents)+' de charges saisies';
  $('tantiemesView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.coproprietes)+'</b><span>lignes copropriété</span></div>'+'<div><b>'+esc(fmt(out.chargesCents))+'</b><span>charges saisies</span></div>'+'</div>'+'<p class="hint">Répartition par tantièmes recalculable en centimes exacts, reliquat au dernier lot.</p>';}
const _renderTantiemesOrig=render;render=function(){_renderTantiemesOrig();renderTantiemes();};renderTantiemes();

// --- Comptabilité — lettrage proposé à valider DIAVICIN (lot 61) ---
function renderLettrage(){if(!window.DIAVICIN_LETTRAGE||!$(' lettrageView'.trim()))return;
  const out=DIAVICIN_LETTRAGE.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('lettrageNote').textContent=out.proposals+' lettrage(s) proposé(s)';
  $('lettrageView').innerHTML=out.lines?'<div class="kpis">'+'<div><b>'+esc(out.lines)+'</b><span>lignes écritures</span></div>'+'<div><b>'+esc(out.proposals)+'</b><span>propositions</span></div>'+'<div><b>'+esc(out.unmatched)+'</b><span>non lettrées</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Compte</th><th>Débit</th><th>Crédit</th><th>Montant</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.compte)+'</td><td>'+esc(x.debitRef)+'</td><td>'+esc(x.creditRef)+'</td><td>'+esc(fmt(x.montantCents))+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Validation humaine, zéro lettrage automatique.</p>':'<p class="hint">Aucune écriture saisie.</p>';}
const _renderLettrageOrig=render;render=function(){_renderLettrageOrig();renderLettrage();};renderLettrage();

// --- Fiscalité — échéancier des obligations DIAVICIN (lot 62) ---
function renderTaxcalendar(){if(!window.DIAVICIN_TAXCALENDAR||!$(' taxcalendarView'.trim()))return;
  const out=DIAVICIN_TAXCALENDAR.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('taxcalendarNote').textContent=out.late+' en retard, '+out.due30+' sous 30 jours';
  $('taxcalendarView').innerHTML=out.total?'<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>obligations</span></div>'+'<div><b>'+esc(out.late)+'</b><span>en retard</span></div>'+'<div><b>'+esc(out.due30)+'</b><span>sous 30 jours</span></div>'+'</div>'+'<div class="tablewrap"><table><thead><tr><th>Référence</th><th>Libellé</th><th>Échéance</th><th>Jours restants</th></tr></thead><tbody>'+out.rows.slice(0,50).map(x=>'<tr><td>'+esc(x.reference)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.echeance)+'</td><td>'+esc(x.joursRestants)+'</td></tr>').join('')+'</tbody></table></div>'+'<p class="hint">Obligations paramétrées par la société.</p>':'<p class="hint">Aucune obligation fiscale saisie.</p>';}
const _renderTaxcalendarOrig=render;render=function(){_renderTaxcalendarOrig();renderTaxcalendar();};renderTaxcalendar();

// --- RH — congés, jours ouvrés et soldes DIAVICIN (lot 63) ---
function renderLeaves(){if(!window.DIAVICIN_LEAVES||!$(' leavesView'.trim()))return;
  const out=DIAVICIN_LEAVES.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('leavesNote').textContent=out.enAttente+' demande(s) en attente';
  $('leavesView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.demandes)+'</b><span>demandes</span></div>'+'<div><b>'+esc(out.enAttente)+'</b><span>en attente</span></div>'+'<div><b>'+esc(out.joursPris)+'</b><span>jours ouvrés pris validés</span></div>'+'</div>'+'<p class="hint">Droits et reports paramétrés par la société.</p>';}
const _renderLeavesOrig=render;render=function(){_renderLeavesOrig();renderLeaves();};renderLeaves();

// --- CNDP — registre des traitements et droits DIAVICIN (lot 64) ---
function renderCndp(){if(!window.DIAVICIN_CNDP||!$(' cndpView'.trim()))return;
  const out=DIAVICIN_CNDP.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('cndpNote').textContent=out.enRetard+' demande(s) de droits en retard';
  $('cndpView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.traitements)+'</b><span>traitements/consentements</span></div>'+'<div><b>'+esc(out.demandes)+'</b><span>demandes de droits</span></div>'+'<div><b>'+esc(out.enRetard)+'</b><span>en retard</span></div>'+'</div>'+'<p class="hint">Délais paramétrés ; aucune donnée personnelle exposée ici.</p>';}
const _renderCndpOrig=render;render=function(){_renderCndpOrig();renderCndp();};renderCndp();

// --- Portails externes — accès cloisonné et consentements DIAVICIN (lot 65) ---
function renderPortalaccess(){if(!window.DIAVICIN_PORTALACCESS||!$(' portalaccessView'.trim()))return;
  const out=DIAVICIN_PORTALACCESS.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('portalaccessNote').textContent=out.portails+' ligne(s) portail saisie(s)';
  $('portalaccessView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.portails)+'</b><span>portails</span></div>'+'<div><b>'+esc(out.demandes)+'</b><span>demandes externes</span></div>'+'<div><b>'+esc(out.consentements)+'</b><span>consentements validés</span></div>'+'</div>'+'<p class="hint">Jetons en empreinte SHA-256 seulement, consentement révocable, accès par dossier.</p>';}
const _renderPortalaccessOrig=render;render=function(){_renderPortalaccessOrig();renderPortalaccess();};renderPortalaccess();

// --- SaaS — tenants, licences, quotas DIAVICIN (lot 66) ---
function renderTenant(){if(!window.DIAVICIN_TENANT||!$(' tenantView'.trim()))return;
  const out=DIAVICIN_TENANT.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('tenantNote').textContent=out.supportOuvert+' ticket(s) support ouvert(s)';
  $('tenantView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.tenants)+'</b><span>tenants</span></div>'+'<div><b>'+esc(out.licences)+'</b><span>licences/abonnements</span></div>'+'<div><b>'+esc(out.supportOuvert)+'</b><span>support ouvert</span></div>'+'</div>'+'<p class="hint">Quotas paramétrés ; séparation admin éditeur / client.</p>';}
const _renderTenantOrig=render;render=function(){_renderTenantOrig();renderTenant();};renderTenant();

// --- Sauvegarde — rétention et restauration DIAVICIN (lot 67) ---
function renderRetention(){if(!window.DIAVICIN_RETENTION||!$(' retentionView'.trim()))return;
  const out=DIAVICIN_RETENTION.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('retentionNote').textContent=out.sauvegardes+' sauvegarde(s) saisie(s)';
  $('retentionView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.sauvegardes)+'</b><span>sauvegardes saisies</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderRetentionOrig=render;render=function(){_renderRetentionOrig();renderRetention();};renderRetention();

// --- Supervision exploitation — portes et fraîcheur DIAVICIN (lot 68) ---
function renderOpshealth(){if(!window.DIAVICIN_OPSHEALTH||!$(' opshealthView'.trim()))return;
  const out=DIAVICIN_OPSHEALTH.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('opshealthNote').textContent=out.productionAutorisee?'Production autorisée':'Pré-production NO-GO';
  $('opshealthView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.saisies)+'</b><span>saisies locales</span></div>'+'<div><b>'+esc(out.enAttente)+'</b><span>en attente validation</span></div>'+'<div><b>'+esc(out.rejetes)+'</b><span>rejetées</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderOpshealthOrig=render;render=function(){_renderOpshealthOrig();renderOpshealth();};renderOpshealth();

// --- Intégrité des relations — références orphelines DIAVICIN (lot 69) ---
function renderRelations(){if(!window.DIAVICIN_RELATIONS||!$(' relationsView'.trim()))return;
  const out=DIAVICIN_RELATIONS.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('relationsNote').textContent="Contrôle local, aucune correction automatique";
  $('relationsView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.references)+'</b><span>références connues</span></div>'+'<div><b>'+esc(out.liens)+'</b><span>liens contrôlés</span></div>'+'<div><b>'+esc(out.orphelins)+'</b><span>liens orphelins</span></div>'+'<div><b>'+esc(out.complets)+'</b><span>liens résolus</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderRelationsOrig=render;render=function(){_renderRelationsOrig();renderRelations();};renderRelations();

// --- GED — registre versions, empreintes et signatures DIAVICIN (lot 70) ---
function renderDocregistry(){if(!window.DIAVICIN_DOCREGISTRY||!$(' docregistryView'.trim()))return;
  const out=DIAVICIN_DOCREGISTRY.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('docregistryNote').textContent="Aucun document envoyé sans Cloudinary";
  $('docregistryView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.documents)+'</b><span>documents saisis</span></div>'+'<div><b>'+esc(out.versions)+'</b><span>versions déclarées</span></div>'+'<div><b>'+esc(out.sansEmpreinte)+'</b><span>sans empreinte</span></div>'+'<div><b>'+esc(out.signes)+'</b><span>signés déclarés</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderDocregistryOrig=render;render=function(){_renderDocregistryOrig();renderDocregistry();};renderDocregistry();

// --- Comptabilité — plan de posting idempotent à valider DIAVICIN (lot 71) ---
function renderPosting(){if(!window.DIAVICIN_POSTING||!$(' postingView'.trim()))return;
  const out=DIAVICIN_POSTING.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('postingNote').textContent="Zéro écriture comptable automatique";
  $('postingView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.lignes)+'</b><span>lignes éligibles</span></div>'+'<div><b>'+esc(fmt(out.debitCents))+'</b><span>débit proposé</span></div>'+'<div><b>'+esc(fmt(out.creditCents))+'</b><span>crédit proposé</span></div>'+'<div><b>'+esc(out.equilibre)+'</b><span>équilibre</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderPostingOrig=render;render=function(){_renderPostingOrig();renderPosting();};renderPosting();

// --- BI — fraîcheur et couverture des snapshots DIAVICIN (lot 72) ---
function renderBifresh(){if(!window.DIAVICIN_BIFRESH||!$(' bifreshView'.trim()))return;
  const out=DIAVICIN_BIFRESH.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('bifreshNote').textContent="Aucun snapshot inventé";
  $('bifreshView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.saisies)+'</b><span>saisies</span></div>'+'<div><b>'+esc(out.modules)+'</b><span>modules couverts</span></div>'+'<div><b>'+esc(out.recentes)+'</b><span>≤ 30 jours</span></div>'+'<div><b>'+esc(out.anciennes)+'</b><span>> 30 jours</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderBifreshOrig=render;render=function(){_renderBifreshOrig();renderBifresh();};renderBifresh();

// --- Recette — matrice de preuves UAT / production DIAVICIN (lot 73) ---
function renderUatevidence(){if(!window.DIAVICIN_UATEVIDENCE||!$(' uatevidenceView'.trim()))return;
  const out=DIAVICIN_UATEVIDENCE.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('uatevidenceNote').textContent="Preuves, pas déclarations";
  $('uatevidenceView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.total)+'</b><span>saisies</span></div>'+'<div><b>'+esc(out.validees)+'</b><span>validées/clôturées</span></div>'+'<div><b>'+esc(out.enAttente)+'</b><span>en attente</span></div>'+'<div><b>'+esc(out.rejetees)+'</b><span>rejetées</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderUatevidenceOrig=render;render=function(){_renderUatevidenceOrig();renderUatevidence();};renderUatevidence();

// --- Contrôle de gestion — rentabilité programme et scénarios DIAVICIN (lot 74) ---
function renderProgscenario(){if(!window.DIAVICIN_PROGSCENARIO||!$(' progscenarioView'.trim()))return;
  const out=DIAVICIN_PROGSCENARIO.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('progscenarioNote').textContent="Paramètres société, aucun taux inventé";
  $('progscenarioView').innerHTML='<div class="kpis">'+'<div><b>'+esc(fmt(out.recettesCents))+'</b><span>recettes saisies</span></div>'+'<div><b>'+esc(fmt(out.coutsCents))+'</b><span>coûts saisis</span></div>'+'<div><b>'+esc(fmt(out.margeCents))+'</b><span>marge saisie</span></div>'+'<div><b>'+esc(fmt(out.margeStressCents))+'</b><span>marge stress -10/+10 %</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderProgscenarioOrig=render;render=function(){_renderProgscenarioOrig();renderProgscenario();};renderProgscenario();

// --- Workflows — SLA, délais et escalades proposées DIAVICIN (lot 75) ---
function renderWorkflowsla(){if(!window.DIAVICIN_WORKFLOWSLA||!$(' workflowslaView'.trim()))return;
  const out=DIAVICIN_WORKFLOWSLA.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('workflowslaNote').textContent="Escalade proposée, jamais automatique";
  $('workflowslaView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.enAttente)+'</b><span>en attente</span></div>'+'<div><b>'+esc(out.dansDelai)+'</b><span>≤ 2 jours</span></div>'+'<div><b>'+esc(out.aRelancer)+'</b><span>3 à 7 jours</span></div>'+'<div><b>'+esc(out.escalade)+'</b><span>> 7 jours</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderWorkflowslaOrig=render;render=function(){_renderWorkflowslaOrig();renderWorkflowsla();};renderWorkflowsla();

// --- Administration — revue des accès et séparation des tâches DIAVICIN (lot 76) ---
function renderAccessreview(){if(!window.DIAVICIN_ACCESSREVIEW||!$(' accessreviewView'.trim()))return;
  const out=DIAVICIN_ACCESSREVIEW.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('accessreviewNote').textContent="Revue locale, permissions serveur à prouver";
  $('accessreviewView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.saisies)+'</b><span>saisies</span></div>'+'<div><b>'+esc(out.createurs)+'</b><span>créateurs</span></div>'+'<div><b>'+esc(out.autoValidation)+'</b><span>auto-validations suspectes</span></div>'+'<div><b>'+esc(out.sansCreateur)+'</b><span>sans créateur</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderAccessreviewOrig=render;render=function(){_renderAccessreviewOrig();renderAccessreview();};renderAccessreview();

// --- Stock immobilier — grille des lots par étage DIAVICIN (lot 77) ---
function renderLotgrid(){if(!window.DIAVICIN_LOTGRID||!$(' lotgridView'.trim()))return;
  const out=DIAVICIN_LOTGRID.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('lotgridNote').textContent="Lecture seule, verrou serveur à prouver";
  $('lotgridView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.lots)+'</b><span>lots saisis</span></div>'+'<div><b>'+esc(out.etages)+'</b><span>étages</span></div>'+'<div><b>'+esc(out.disponibles)+'</b><span>disponibles</span></div>'+'<div><b>'+esc(out.reservesVendus)+'</b><span>réservés/vendus</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderLotgridOrig=render;render=function(){_renderLotgridOrig();renderLotgrid();};renderLotgrid();

// --- Achats — comparatif des offres et budget DIAVICIN (lot 78) ---
function renderOffercompare(){if(!window.DIAVICIN_OFFERCOMPARE||!$(' offercompareView'.trim()))return;
  const out=DIAVICIN_OFFERCOMPARE.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('offercompareNote').textContent="Aucune attribution automatique";
  $('offercompareView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.offres)+'</b><span>offres saisies</span></div>'+'<div><b>'+esc(out.fournisseurs)+'</b><span>fournisseurs</span></div>'+'<div><b>'+esc(fmt(out.moinsDisanteCents))+'</b><span>offre moins-disante</span></div>'+'<div><b>'+esc(fmt(out.ecartCents))+'</b><span>écart max-min</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderOffercompareOrig=render;render=function(){_renderOffercompareOrig();renderOffercompare();};renderOffercompare();

// --- Chantier — courbe S et pénalités paramétrées DIAVICIN (lot 79) ---
function renderScurve(){if(!window.DIAVICIN_SCURVE||!$(' scurveView'.trim()))return;
  const out=DIAVICIN_SCURVE.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('scurveNote').textContent="Aucun taux inventé";
  $('scurveView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.situations)+'</b><span>situations</span></div>'+'<div><b>'+esc(out.avancementPct)+'</b><span>avancement réel %</span></div>'+'<div><b>'+esc(out.prevuPct)+'</b><span>avancement prévu %</span></div>'+'<div><b>'+esc(out.ecartPoints)+'</b><span>écart points</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderScurveOrig=render;render=function(){_renderScurveOrig();renderScurve();};renderScurve();

// --- Contrôle de gestion — écarts prix et volume DIAVICIN (lot 80) ---
function renderPricevolume(){if(!window.DIAVICIN_PRICEVOLUME||!$(' pricevolumeView'.trim()))return;
  const out=DIAVICIN_PRICEVOLUME.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('pricevolumeNote').textContent="Analytique serveur à prouver";
  $('pricevolumeView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.lignes)+'</b><span>lignes analysées</span></div>'+'<div><b>'+esc(fmt(out.ecartPrixCents))+'</b><span>écart prix</span></div>'+'<div><b>'+esc(fmt(out.ecartVolumeCents))+'</b><span>écart volume</span></div>'+'<div><b>'+esc(fmt(out.ecartTotalCents))+'</b><span>écart total</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderPricevolumeOrig=render;render=function(){_renderPricevolumeOrig();renderPricevolume();};renderPricevolume();

// --- Foncier — faisabilité et scénarios DIAVICIN (lot 81) ---

function renderLandfeasibility(){if(!window.DIAVICIN_LANDFEASIBILITY||!$('landfeasibilityView'))return;
  const out=DIAVICIN_LANDFEASIBILITY.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('landfeasibilityNote').textContent="Scénarios locaux, décision serveur à prouver";
  $('landfeasibilityView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.scenarios)+'</b><span>scénarios complets</span></div>'+'<div><b>'+esc(fmt(out.margeCents))+'</b><span>marge prévisionnelle</span></div>'+'<div><b>'+esc(out.margePct===null?'nd':out.margePct+' %')+'</b><span>marge / recettes</span></div>'+'<div><b>'+esc(fmt(out.stressCents))+'</b><span>marge stressée</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderLandfeasibilityOrig=render;render=function(){_renderLandfeasibilityOrig();renderLandfeasibility();};renderLandfeasibility();

// --- VEFA — allocation paiements et séquestre DIAVICIN ---
function renderVefaallocation(){if(!window.DIAVICIN_VEFAALLOCATION||!$(' vefaallocationView'.trim()))return;
  const out=DIAVICIN_VEFAALLOCATION.build(allEntries());const fmt=DIAVICIN_KPI.fmtMad;
  $('vefaallocationNote').textContent="Allocation locale, déblocage serveur à prouver";
  $('vefaallocationView').innerHTML='<div class="kpis">'+'<div><b>'+esc(out.dossiers)+'</b><span>dossiers</span></div>'+'<div><b>'+esc(fmt(out.soldeCents))+'</b><span>solde restant</span></div>'+'<div><b>'+esc(fmt(out.impayeCents))+'</b><span>impayés appels</span></div>'+'<div><b>'+esc(fmt(out.sequestreCents))+'</b><span>séquestres saisis</span></div>'+'</div>'+'<p class="hint">'+esc(out.mention)+'</p>';}
const _renderVefaallocationOrig=render;render=function(){_renderVefaallocationOrig();renderVefaallocation();};renderVefaallocation();


// UX-P1 : adaptation des tableaux et accès aux rubriques secondaires.
window.DIAVICIN_UXP1.watchTables(document.body);
const workspaceCards=$('workspaceCards');
function filterWorkspaceCards(){
 const q=$('workspaceSearch').value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 let count=0;const cards=[...workspaceCards.querySelectorAll(':scope > section.card')];
 for(const card of cards){const label=(card.getAttribute('aria-label')||'')+' '+(card.querySelector('h3')?.textContent||'');
  card.hidden=!label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q);if(!card.hidden)count++;}
 $('workspaceCount').textContent=count+' / '+cards.length+' rubriques';
}
$('workspaceSearch').addEventListener('input',filterWorkspaceCards);filterWorkspaceCards();
