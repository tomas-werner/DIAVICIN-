// Lecture PostgreSQL Preview explicite, jamais de repli sur le stockage local.
(function(root){
 const specialized=new Set(['admin','saas','portails','workflow','compta','referentiels','rh','paie','ged']);
 const eligible=(catalog,module,form)=>!specialized.has(module)&&Boolean(catalog?.modules?.some(m=>m.id===module&&m.forms.includes(form)));
 const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
 const sessionKey=u=>u?.product==='business'&&uuid(u.companyId)&&uuid(u.userId)&&u.permissions?.includes('read')?u.companyId+'|'+u.userId:null;
 class PreviewError extends Error{constructor(code,status=0){super(code);this.code=code;this.status=status;}}
 const safeCode=(value,fallback)=>typeof value==='string'&&/^[a-z0-9_]{1,80}$/.test(value)?value:fallback;
 async function request(fetcher,path,signal){
  let r;try{r=await fetcher(path,{method:'GET',credentials:'same-origin',cache:'no-store',signal,headers:{Accept:'application/json'}});}catch{throw new PreviewError('reseau_indisponible');}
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
  const data=await request(fetcher,'/api/records?'+query,signal);
  if(data.durable!==true||!Array.isArray(data.records)||data.records.length>50||data.records.some(r=>!r||r.module!==module||r.form!==form||!uuid(r.id)||!Number.isSafeInteger(Number(r.row_version))||Number(r.row_version)<1||typeof r.status!=='string'||!r.data||typeof r.data!=='object'||Array.isArray(r.data)))throw new PreviewError('reponse_durable_invalide');
  const after=await request(fetcher,'/api/auth/me',signal);
  if(sessionKey(after.user)!==identity)throw new PreviewError('session_modifiee',401);
  return data.records;
 }
 root.DIAVICIN_RECORDS_PREVIEW=Object.freeze({eligible,sessionKey,list,PreviewError});
})(window);
