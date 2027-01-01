// DIAVICIN OCR — extraction de champs clés depuis un texte OCR, revue humaine obligatoire.
// Aucune écriture automatique ; CIN jamais en clair (masquée).
(function(){
const maskCin=v=>{const s=String(v).replace(/\s/g,'').toUpperCase();return s.length<=3?'***':s.slice(0,2)+'***'+s.slice(-1)};
function extract(text){
  const t=String(text||'');const out={fields:{},confidence:{},warnings:[]};
  const set=(k,v,c)=>{if(v!==undefined&&v!==null&&String(v).trim()!==''){out.fields[k]=String(v).trim();out.confidence[k]=c}};
  let m;
  const references=[...t.matchAll(/(?:\br[ée]f(?:[ée]rence)?\s*[:#]|\b(?:facture|contrat)\s*n[°o]?\s*[:#]?)\s*([A-Z0-9][A-Z0-9\-\/]{2,})/gi)].map(x=>x[1]);
  const uniqueRef=[...new Set(references.map(x=>x.toUpperCase()))];
  if(uniqueRef.length===1)set('Référence',references[0],90);else if(uniqueRef.length>1){out.multipleReferences=true;out.warnings.push('Références multiples : fractionner le document avant préremplissage');}
  m=t.match(/(?:libell[ée]|objet|d[ée]signation)\s*[:]\s*(.+)/i);set('Libellé',m?.[1]?.slice(0,120),85);
  function dateValue(d,mo,y){
    const value=y+'-'+mo.padStart(2,'0')+'-'+d.padStart(2,'0');
    return Number.isFinite(Date.parse(value))&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value?value:null;
  }
  function labelledDate(pattern,k){
    const hits=[...t.matchAll(new RegExp('^\\s*(?:'+pattern+')\\s*[:=]?\\s*(\\d{1,2})[\\/.\\-](\\d{1,2})[\\/.\\-](\\d{4})','gim'))];
    const values=[...new Set(hits.map(x=>dateValue(x[1],x[2],x[3])))];
    if(values.length===1&&values[0])set(k,values[0],85);
    else if(hits.length)out.warnings.push(k+' : date ambiguë ou invalide');
    return hits.length;
  }
  const dated=labelledDate('date(?: de facture| du document)?','Date')+
    labelledDate('[ée]ch[ée]ance|date d[’\']?[ée]ch[ée]ance','Échéance')+
    labelledDate('date de signature','Date signature')+
    labelledDate('date d[’\']acte',"Date d'acte");
  if(!dated){
    const values=[...new Set([...t.matchAll(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/g)].map(x=>dateValue(x[1],x[2],x[3])))];
    if(values.length===1&&values[0])set('Date',values[0],75);
    else if(values.length)out.warnings.push('Dates multiples ou invalides : vérifier manuellement');
  }
  const amount=(label,k)=>{
    const regex=new RegExp(label+'[^0-9\\r\\n]{0,20}([0-9][0-9 \\u00a0]*(?:[.,][0-9]{1,2})?)','gi');
    const values=[...new Set([...t.matchAll(regex)].map(x=>x[1].replace(/[ \u00a0]/g,'').replace(',','.')))];
    if(values.length>1){out.warnings.push(k+' : montants multiples à vérifier');return null;}
    return values[0]??null;
  };
  set('Montant TTC',amount('(?:total\\s*)?ttc','Montant TTC'),90);
  set('Montant HT',amount('(?:total\\s*)?ht','Montant HT'),85);
  m=t.match(/tva[^0-9%]{0,12}(\d{1,2}(?:[.,]\d+)?)\s*%/i);set('TVA %',m?.[1]?.replace(',','.'),85);
  m=t.match(/[\w.+-]+@[\w-]+\.[\w.]+/);set('E-mail',m?.[0],95);
  m=t.match(/(?:\+212|0)([ \-]?\d){9}/);set('Téléphone',m?.[0]?.replace(/[ \-]/g,''),85);
  m=t.match(/\b(?:cin|carte\s+d['’]identit[ée])\s*[:#]?\s*([A-Z]{1,2}\s?\d{5,8})\b/i);
  if(m){out.fields['CIN (masquée)']=maskCin(m[1]);out.confidence['CIN (masquée)']=90}
  m=t.match(/\b(?:tf|titre\s+foncier)\s*[:#]?\s*([0-9]+\/[0-9]+|[A-Z0-9\-\/]+)/i);set('Titre foncier',m?.[1],80);
  m=t.match(/\blot\s*(?:n[°o])?\s*[:#]?\s*([A-Z0-9\-]+)/i);set('Lot',m?.[1],75);
  m=t.match(/surface[^0-9]{0,15}([0-9]+(?:[.,][0-9]+)?)\s*m/i);set('Surface m²',m?.[1]?.replace(',','.'),80);
  // Extraction explicite : ne pas confondre date de signature/échéance avec la date générique.
  const labelled=(label,k,c=85)=>{
    const regex=new RegExp('^\\s*(?:'+label+')\\s*[:=]\\s*([^\\r\\n]+)','gim');
    const values=[...new Set(Array.from(t.matchAll(regex),x=>x[1].trim().slice(0,120)))];
    if(values.length===1)set(k,values[0],c);
    else if(values.length>1){delete out.fields[k];delete out.confidence[k];out.warnings.push(k+' : plusieurs valeurs, à renseigner manuellement');}
  };
  labelled('fournisseur','Fournisseur');labelled('acqu[ée]reur','Acquéreur');
  labelled('client(?: / tiers)?','Client / tiers');labelled('programme','Programme');
  labelled('b[âa]timent','Bâtiment');labelled('matricule','Matricule');
  labelled('ice','ICE',90);labelled('identifiant fiscal|i\\.f\\.','Identifiant fiscal',85);
  labelled('notaire','Notaire');labelled('banque','Banque');
  labelled('r[ée]f[ée]rence instrument','Référence instrument');
  labelled('locataire','Locataire');labelled('bien','Bien');
  labelled('article','Article');
  const vals=Object.values(out.confidence);
  out.overall=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0;
  out.critical=Object.entries(out.confidence).filter(([,c])=>c<80).map(([k])=>k);
  if(!out.fields['Référence'])out.warnings.push('Référence non détectée : saisie manuelle requise');
  if(!out.fields['Montant TTC']&&!out.fields['Montant HT'])out.warnings.push('Aucun montant détecté');
  return out;
}
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const ALIASES={'surface m²':['superficie m²'],'lot':['projet / lot'],
 'fournisseur':['client / tiers'],'acquereur':['client / tiers'],'locataire':['client / tiers']};
const ALLOWED=new Set(['Référence','Libellé','Date','Échéance','Date signature',"Date d'acte",'Montant HT','TVA %','Montant TTC','E-mail','Téléphone','Titre foncier','Lot','Surface m²',
 'Fournisseur','Acquéreur','Client / tiers','Programme','Bâtiment','Matricule','ICE','Identifiant fiscal','Notaire','Banque','Référence instrument','Locataire','Bien','Article'].map(norm));
function validValue(d,v){
 if(typeof v!=='string'||!v.trim()||v.length>250)return false;
 if(d.type==='number')return /^-?\d+(?:\.\d+)?$/.test(v)&&Number.isFinite(Number(v));
 if(d.type==='date')return /^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
 if(d.type==='select')return (d.options||[]).includes(v);
 if(d.type==='email')return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
 return true;
}
function mapFields(extracted,definitions){
 if(extracted?.multipleReferences===true)return {mapped:[],unmapped:Object.entries(extracted.fields||{}).map(([source,value])=>({source,value,reason:'Document à fractionner'}))};
 const defs=new Map((definitions||[]).map(d=>[norm(d.name),d])),used=new Map(),unmapped=[],conflicts=new Set();
 for(const [source,raw] of Object.entries(extracted?.fields||{})){
  const key=norm(source),value=String(raw).trim();
  const d=ALLOWED.has(key)?defs.get(key)||(ALIASES[key]||[]).map(n=>defs.get(norm(n))).find(Boolean):null;
  if(!d||!validValue(d,value)){unmapped.push({source,value,reason:!d?'Champ non prévu':'Valeur à vérifier'});continue;}
  const existing=used.get(d.name);
  if(existing&&existing.value!==value){conflicts.add(d.name);unmapped.push({...existing,reason:'Valeurs contradictoires'},{source,value,reason:'Valeurs contradictoires'});used.delete(d.name);continue;}
  if(conflicts.has(d.name)){unmapped.push({source,value,reason:'Valeurs contradictoires'});continue;}
  if(!existing)used.set(d.name,{source,target:d.name,value,confidence:extracted.confidence?.[source]??null});
 }
 return {mapped:[...used.values()],unmapped};
}
function suggestTarget(text,catalog){
 const t=norm(text),candidates=[];
 if(/\btitre foncier\b/.test(t)&&/\b(?:attestation|certificat|titre foncier)\b/.test(t)&&!/\bfacture\b/.test(t))candidates.push(['foncier','Titres fonciers']);
 if(/\b(?:contrat|acte)\b/.test(t)&&/\bvefa\b/.test(t))candidates.push(['ventes','VEFA & jalons']);
 if(/\bfiche (?:de )?lot\b/.test(t))candidates.push(['stock','Lots / unités']);
 if(/\b(?:recu|quittance)\b/.test(t)&&/\bencaissement\b/.test(t))candidates.push(['finance','Encaissements']);
 // Une facture ne présume jamais un acte comptable ou une commande.
 if(/\bfacture\b/.test(t))candidates.push(['ged','Documents']);
 if(candidates.length!==1)return null;
 const [moduleId,form]=candidates[0];
 return catalog?.modules?.some(m=>m.id===moduleId&&m.forms.includes(form))?{moduleId,form}:null;
}
const redactCin=t=>String(t||'').replace(/(\b(?:cin|carte\s+d['’]identit[ée])\s*[:#]?\s*)([A-Z]{1,2}\s?\d{5,8})\b/gi,(_,prefix,value)=>prefix+maskCin(value));
window.DIAVICIN_OCR={extract,maskCin,mapFields,suggestTarget,redactCin};
})();
