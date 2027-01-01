// Lecture PostgreSQL Preview explicite, jamais de repli sur le stockage local.
(function(root){
 const specialized=new Set(['admin','saas','portails','workflow','compta','referentiels','rh','paie','ged']);
 const eligible=(catalog,module,form)=>!specialized.has(module)&&Boolean(catalog?.modules?.some(m=>m.id===module&&m.forms.includes(form)));
 const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
 const sessionKey=u=>u?.product==='business'&&uuid(u.companyId)&&uuid(u.userId)&&u.permissions?.includes('read')?u.companyId+'|'+u.userId:null;
 class PreviewError extends Error{constructor(code,status=0){super(code);this.code=code;this.status=status;}}
 const safeCode=(value,fallback)=>typeof value==='string'&&/^[a-z0-9_]{1,80}$/.test(value)?value:fallback;
 async function request(fetcher,path,signal,body,identity,method=body===undefined?'GET':'POST'){
  let r;try{r=await fetcher(path,{method,credentials:'same-origin',cache:'no-store',signal,headers:{Accept:'application/json',...(body===undefined?{}:{'Content-Type':'application/json'}),...(identity?{'X-Diavicin-Expected-Identity':identity}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});}catch{throw new PreviewError('reseau_indisponible');}
  let x;try{x=await r.json();}catch{throw new PreviewError('reponse_invalide',r.status);}
  if(!r.ok||x?.ok!==true)throw new PreviewError(safeCode(x?.error,'requete_refusee'),r.status);
  return x;
 }
 async function list(fetcher,catalog,context,signal){
  const {module,form,offset=0}=context;
  if(!eligible(catalog,module,form)||!Number.isSafeInteger(offset)||offset<0||offset>100000)throw new PreviewError('formulaire_non_raccorde');
  const before=await request(fetcher,'/api/auth/me',signal),identity=sessionKey(before.user);
  if(!identity||identity!==context.identity)throw new PreviewError('session_non_autorisee',401);
  const query=new URLSearchParams({module,form,offset:String(offset),limit:'50'});
  if(context.availableLot===true){if(module!=='stock'||form!=='Lots / unités')throw new PreviewError('filtre_lot_invalide');query.set('availableLot','1');query.set('status','Validé');}
  const data=await request(fetcher,'/api/records?'+query,signal,undefined,identity);
  if(data.durable!==true||!Array.isArray(data.records)||data.records.length>50||data.records.some(r=>!r||r.module!==module||r.form!==form||!uuid(r.id)||!Number.isSafeInteger(Number(r.row_version))||Number(r.row_version)<1||typeof r.status!=='string'||context.availableLot===true&&r.status!=='Validé'||!r.data||typeof r.data!=='object'||Array.isArray(r.data)))throw new PreviewError('reponse_durable_invalide');
  const after=await request(fetcher,'/api/auth/me',signal);
  if(sessionKey(after.user)!==identity)throw new PreviewError('session_modifiee',401);
  return data.records;
 }
 const claim=new Set(['stock|Options & réservations','crm|Réservations','ventes|Contrats de réservation','ventes|VEFA & jalons','actes|Actes de vente']);
 const requiresLot=(module,form)=>claim.has(module+'|'+form);
 const canCreate=(catalog,module,form)=>eligible(catalog,module,form);
 const collect=(fields,values)=>{
  const data=Object.create(null),allowed=new Set(fields.map(f=>f.name).filter(k=>k!=='Statut'&&!k.startsWith('_')));
  for(const [k,v] of Object.entries(values)){if(!allowed.has(k)||typeof v!=='string')throw new PreviewError('champ_hors_contrat');if(v!=='')data[k]=v;}
  if(!data['Référence']?.trim()||!data['Libellé']?.trim())throw new PreviewError('champs_requis');
  return data;
 };
 async function checkSession(fetcher,identity,permission,signal){
  const before=await request(fetcher,'/api/auth/me',signal);
  if(!identity||sessionKey(before.user)!==identity||!before.user.permissions.includes(permission))throw new PreviewError('session_non_autorisee',403);
 }
 async function create(fetcher,catalog,context,fields,values,signal){
  const {module,form,identity}=context;
  if(!canCreate(catalog,module,form))throw new PreviewError('creation_non_raccordee');
  const data=collect(fields,values),lot=requiresLot(module,form);
  if(lot&&!uuid(context.lotId)||!lot&&context.lotId!==undefined)throw new PreviewError('lot_canonique_requis');
  await checkSession(fetcher,identity,'create',signal);
  const x=await request(fetcher,'/api/records',signal,{module,form,data,...(lot?{lotId:context.lotId}:{})},identity);
  if(x.durable!==true||!uuid(x.record?.id)||x.record.status!=='Brouillon'||Number(x.record.row_version)!==1)throw new PreviewError('ecriture_a_verifier');
  return x.record;
 }
 const immutableLotFields=['Lot','Lot / unité','Référence lot','Titre foncier'];
 const lockedField=(context,name)=>name==='Référence'||requiresLot(context.module,context.form)&&immutableLotFields.includes(name);
 const canEdit=(catalog,context,r)=>canCreate(catalog,context.module,context.form)&&r?.editable===true&&r.module===context.module&&r.form===context.form&&uuid(r.id)&&Number.isSafeInteger(Number(r.row_version))&&Number(r.row_version)>0&&['Brouillon','Rejeté'].includes(r.status);
 async function update(fetcher,catalog,context,record,fields,values,signal){
  if(!canEdit(catalog,context,record))throw new PreviewError('edition_non_autorisee');
  const data=collect(fields,values),version=Number(record.row_version);
  if(data['Référence']!==record.data?.['Référence'])throw new PreviewError('reference_immuable');
  if(requiresLot(context.module,context.form))for(const k of immutableLotFields){
   const old=record.data?.[k];
   if(String(data[k]??'')!==String(old??''))throw new PreviewError('lot_canonique_immuable');
   if(Object.hasOwn(record.data,k))data[k]=old;else delete data[k];
  }
  await checkSession(fetcher,context.identity,'update',signal);
  const x=await request(fetcher,'/api/records',signal,{id:record.id,version,data},context.identity,'PATCH');
  if(x.durable!==true||x.record?.id!==record.id||x.record.status!==record.status||Number(x.record.row_version)!==version+1)throw new PreviewError('ecriture_a_verifier');
  return x.record;
 }
 const rules=Object.freeze({
  submit:{perm:'submit',to:'En attente validation'},approve:{perm:'approve',to:'Validé'},reject:{perm:'reject',to:'Rejeté',reason:true},return:{perm:'reject',to:'Brouillon',reason:true},close:{perm:'approve',to:'Clôturé'},cancel:{perm:'approve',to:'Annulé',reason:true}
 });
 function actions(catalog,context,record,permissions){
  if(!eligible(catalog,context.module,context.form)||record?.module!==context.module||record?.form!==context.form||!uuid(record.id)||!Number.isSafeInteger(Number(record.row_version))||Number(record.row_version)<1||!Array.isArray(record.actions)||!permissions.includes('create'))return [];
  return [...new Set(record.actions)].filter(a=>Object.hasOwn(rules,a)&&permissions.includes(rules[a].perm));
 }
 async function transition(fetcher,catalog,context,record,action,reason,permissions,signal){
  if(!actions(catalog,context,record,permissions).includes(action))throw new PreviewError('transition_non_autorisee');
  const rule=rules[action],version=Number(record.row_version);
  if(typeof reason!=='string'||reason.length>500||(rule.reason&&!reason.trim()))throw new PreviewError('motif_requis');
  await checkSession(fetcher,context.identity,rule.perm,signal);
  const x=await request(fetcher,'/api/records',signal,{action:'transition',id:record.id,version,transition:action,reason},context.identity);
  if(x.durable!==true||x.record?.id!==record.id||x.record.status!==rule.to||Number(x.record.row_version)!==version+1)throw new PreviewError('ecriture_a_verifier');
  return x.record;
 }
 root.DIAVICIN_RECORDS_PREVIEW=Object.freeze({eligible,sessionKey,list,canCreate,requiresLot,create,canEdit,lockedField,update,actions,transition,rules,PreviewError});
})(window);
