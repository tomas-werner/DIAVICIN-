(function(){
 const $=id=>document.getElementById(id);
 const memberMode={domain:'admin',view:'members',title:'Membres et rôles — agrégats sans identités',fields:['label','member_count','permissions'],labels:['Rôle','Adhésions','Permissions déclarées']};
 const modes={
 'workflow|Circuits de validation':{domain:'workflow_circuits',view:'circuits',title:'Circuits préparés — aucun effet sur les validations',fields:['module','form','transition','reviewer_role','status','draft_count','decision_status'],labels:['Module','Formulaire','Transition','Rôle','Statut','Propositions','Contrôle']},
 'workflow|Délégations':{domain:'workflow_delegations',view:'delegations',title:'Mes propositions de délégation en période — aucun droit effectif',fields:['module','form','action','status','draft_count','decision_status'],labels:['Module','Formulaire','Action','Statut','Propositions','Contrôle']},
 'ged|Versions':{domain:'ged_versions',view:'versions',title:'Versions GED — empreintes enregistrées, aucun accès fichier',fields:['version','document_count','review_status'],labels:['Version','Documents','Contrôle']},
 'workflow|Exceptions':{domain:'workflow',view:'exceptions',title:'Dossiers génériques rejetés ou annulés — aucune résolution automatique',fields:['module','form','status','pending_count'],labels:['Module','Formulaire','Statut','Dossiers']},
 'ged|Scan OCR':{domain:'ged',view:'scan_queue',title:'Documents à vérifier par rattachement — aucun scan déclenché',fields:['attachment_state','document_count','review_status'],labels:['Rattachement','À vérifier','Contrôle']},
 'ged|Documents':{domain:'ged',view:'documents',title:'Registre GED — compteurs de rattachement sans fichier',fields:['attachment_state','document_count','review_status'],labels:['Rattachement','Documents','Contrôle']},
 'ged|Validation OCR':{domain:'ged',view:'ocr_review',title:'Statuts OCR enregistrés — aucune validation depuis cette vue',fields:['ocr_status','document_count','review_status'],labels:['Statut enregistré','Documents','Contrôle']},
 'admin|Utilisateurs':memberMode,
 'admin|Rôles & permissions':memberMode,
 'admin|Sociétés / dossiers':{domain:'admin',view:'company',title:'Société de la session (Business uniquement)',fields:['company_name','created_at'],labels:['Société','Création']},
 "admin|Journal d'audit":{domain:'audit',view:'actions',title:'Journal générique — compteurs par action, intégrité non certifiée',fields:['action','event_count'],labels:['Action','Événements']},
 'workflow|Boîte d’approbation':{domain:'workflow',view:'approvals',title:'File générique en attente — consultation, pas d’approbation',fields:['module','form','pending_count'],labels:['Module','Formulaire','En attente']},
 "workflow|Boîte d'approbation":{domain:'workflow',view:'approvals',title:'File générique en attente — consultation, pas d’approbation',fields:['module','form','pending_count'],labels:['Module','Formulaire','En attente']},

 'rh|Congés & absences':{domain:'hr',view:'leave_scope',title:'Mes habilitations de revue des congés — aucun salarié ni solde',fields:['action','active_count','status'],labels:['Action','Habilitations actives propres','Contrôle']},
 'paie|Éléments de paie':{domain:'hr',view:'payroll_prepare_scope',title:'Mes habilitations de préparation/approbation — aucun montant de paie',fields:['action','active_count','status'],labels:['Action','Habilitations actives propres','Contrôle']},
 'rh|Employés':{domain:'hr',view:'employee_scope',title:'Mes habilitations RH — aucun dossier salarié',fields:['action','active_count','status'],labels:['Action','Habilitations actives propres','Contrôle']},
 'paie|Bulletins':{domain:'hr',view:'payroll_read_scope',title:'Mes habilitations paie — aucun bulletin',fields:['action','active_count','status'],labels:['Action','Habilitations actives propres','Contrôle']},
 'controle|KPI 192':{domain:'bi',view:'mappings',title:'Couverture des 192 mappings KPI (aucune mesure)',fields:['code','unit','scope_count','approved_current','stale_dictionary','measure_status'],labels:['KPI','Unité','Périmètres enregistrés','Mappings approuvés et datés','Dictionnaire ancien','Mesure']},
 'referentiels|Unités & nomenclatures':{domain:'master',view:'units',title:'Unités observées sur articles actifs validés — pas de nomenclature certifiée',fields:['unit','item_count','scope_status'],labels:['Unité','Articles','Périmètre']},
 'referentiels|Taxes & devises':{domain:'master',view:'currencies',title:'Devises observées des tarifs validés et en vigueur — aucun taux fiscal ou de change',fields:['currency','tariff_count','scope_status'],labels:['Devise','Tarifs','Périmètre']},
 'referentiels|Tiers':{domain:'master',view:'parties',title:'Tiers versionnés',fields:['code','label','kind','version','active','status'],labels:['Code','Libellé','Type','Version','Actif','Statut']},
 'referentiels|Articles & services':{domain:'master',view:'items',title:'Articles versionnés',fields:['code','label','unit','version','active','status'],labels:['Code','Libellé','Unité','Version','Actif','Statut']},
 'foncier|Titres fonciers':{domain:'property',view:'land',title:'Titres canoniques — rapprochement des sources',fields:['title_ref','version','source_module','source_form','source_status'],labels:['Titre','Version','Module source','Formulaire source','Statut source']},
 'projets|Programmes':{domain:'property',view:'programs',title:'Programmes canoniques',fields:['title_ref','code','version','source_form','source_status'],labels:['Titre','Programme','Version','Formulaire source','Statut source']},
 'stock|Résidences & bâtiments':{domain:'property',view:'buildings',title:'Bâtiments canoniques',fields:['program_code','code','version','source_status'],labels:['Programme','Bâtiment','Version','Statut source']},
 'stock|Disponibilités':{domain:'property',view:'availability',title:'États canoniques par programme — aucune disponibilité garantie',fields:['title_ref','program_code','availability','unit_count','claims_present','sources_to_review','decision_status'],labels:['Titre','Programme','État déclaré','Lots','Revendications présentes','Sources à revoir','Décision']},
 'stock|Lots / unités':{domain:'property',view:'units',title:'Lots canoniques — statut et revendication (non probants)',fields:['program_code','building_code','level_code','code','version','surface_cm2','price_cents','currency','availability','source_status','source_type_ok','claim_present'],labels:['Programme','Bâtiment','Niveau','Lot','Version','Surface cm²','Prix centimes','Devise','État canonique','Statut source','Type source conforme','Revendication présente']},
 'stock|Prix & grilles':{domain:'master',view:'tariffs',title:'Tarifs commerciaux et achats versionnés (hors grille VEFA)',fields:['party_code','party_version','item_code','item_version','direction','unit_net_cents','currency','valid_from','valid_to','status'],labels:['Tiers','Version tiers','Article','Version article','Sens','Prix net (centimes)','Devise','Début','Fin','Statut']}
 };
 let selected=null,user=null,offset=0,ticket=0,controller=null;
 const identity=u=>(['admin','audit'].includes(selected?.domain)?u?.role==='admin':['admin','reviewer'].includes(u?.role))?window.DIAVICIN_RECORDS_PREVIEW.sessionKey(u):null;
 const say=s=>$('specializedReadStatus').textContent=s;
 const clear=()=>{ticket++;controller?.abort();$('specializedReadRows').replaceChildren();$('specializedReadHead').replaceChildren();$('specializedReadPrev').disabled=true;$('specializedReadNext').disabled=true;};
 const reset=()=>{clear();offset=0;$('specializedReadPanel').hidden=!selected;$('specializedReadTitle').textContent=selected?selected.title+' — Preview':'Consultation spécialisée — Preview';$('specializedReadLoad').disabled=!selected||!identity(user);say(!identity(user)?'Session autorisée requise.':'Consultation serveur sur demande.');};
 window.addEventListener('diavicin:record-context',e=>{const key=e.detail.module+'|'+e.detail.form,v=Object.hasOwn(modes,key)?modes[key]:null;if(v!==selected){selected=v;reset();}});
 window.addEventListener('diavicin:record-session',e=>{user=e.detail;reset();});
 async function load(next){
  const who=identity(user);if(!selected||!who)return;
  clear();const seq=ticket,mode=selected,signal=(controller=new AbortController()).signal;$('specializedReadLoad').disabled=true;say('Consultation du serveur…');
  const get=async path=>{const r=await fetch(path,{credentials:'same-origin',cache:'no-store',signal,headers:{'X-Diavicin-Expected-Identity':who}});const x=await r.json();if(!r.ok||x.ok!==true)throw Error('refus');return x;};
  try{
   if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;
   const data=await get('/api/specialized-read?'+new URLSearchParams({domain:mode.domain,view:mode.view,offset:String(next)}));
   if(seq!==ticket)return;
   if(identity((await get('/api/auth/me')).user)!==who||seq!==ticket)return;
   if(data.domain!==mode.domain||data.view!==mode.view||data.readOnly!==true||data.durable!==true||!Array.isArray(data.rows)||data.rows.length>50)throw Error('reponse');
   const head=document.createElement('tr');for(const label of mode.labels){const th=document.createElement('th');th.textContent=label;head.append(th);}$('specializedReadHead').append(head);
   for(const row of data.rows){const tr=document.createElement('tr');for(const field of mode.fields){const td=document.createElement('td');td.textContent=String(row[field]??'—');tr.append(td);}$('specializedReadRows').append(tr);}
   offset=next;say(data.rows.length+' ligne(s) serveur.');$('specializedReadPrev').disabled=offset===0;$('specializedReadNext').disabled=data.rows.length!==50||offset>=100000;
  }catch{if(seq===ticket){$('specializedReadRows').replaceChildren();$('specializedReadHead').replaceChildren();say('Consultation refusée ou indisponible. Aucun repli local.');}}
  finally{if(seq===ticket)$('specializedReadLoad').disabled=!identity(user);}
 }
 $('specializedReadLoad').onclick=()=>load(0);$('specializedReadPrev').onclick=()=>load(Math.max(0,offset-50));$('specializedReadNext').onclick=()=>load(offset+50);reset();
})();
