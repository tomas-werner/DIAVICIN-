// DIAVICIN OCR — extraction de champs clés depuis un texte OCR, revue humaine obligatoire.
// Aucune écriture automatique ; CIN jamais en clair (masquée).
(function(){
const maskCin=v=>{const s=String(v).replace(/\s/g,'').toUpperCase();return s.length<=3?'***':s.slice(0,2)+'***'+s.slice(-1)};
function extract(text){
  const t=String(text||'');const out={fields:{},confidence:{},warnings:[]};
  const set=(k,v,c)=>{if(v!==undefined&&v!==null&&String(v).trim()!==''){out.fields[k]=String(v).trim();out.confidence[k]=c}};
  let m;
  m=t.match(/(?:r[ée]f(?:[ée]rence)?|facture\s*n[°o]?|contrat\s*n[°o]?)\s*[:#]?\s*([A-Z0-9][A-Z0-9\-\/]{2,})/i);set('Référence',m?.[1],90);
  m=t.match(/(?:libell[ée]|objet|d[ée]signation)\s*[:]\s*(.+)/i);set('Libellé',m?.[1]?.slice(0,120),85);
  m=t.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);
  if(m){const d=m[1].padStart(2,'0'),mo=m[2].padStart(2,'0');if(+mo>=1&&+mo<=12&&+d>=1&&+d<=31)set('Date',`${m[3]}-${mo}-${d}`,80);else out.warnings.push('Date illisible ou invalide');}
  const amount=(label)=>{const r=new RegExp(label+'[^0-9]{0,20}([0-9][0-9\\s\\u00a0]*(?:[.,][0-9]{1,2})?)','i');const x=t.match(r);return x?x[1].replace(/[\s\u00a0]/g,'').replace(',','.'):null};
  set('Montant TTC',amount('(?:total\\s*)?ttc'),90);
  set('Montant HT',amount('(?:total\\s*)?ht'),85);
  m=t.match(/tva[^0-9%]{0,12}(\d{1,2}(?:[.,]\d+)?)\s*%/i);set('TVA %',m?.[1]?.replace(',','.'),85);
  m=t.match(/[\w.+-]+@[\w-]+\.[\w.]+/);set('E-mail',m?.[0],95);
  m=t.match(/(?:\+212|0)([ \-]?\d){9}/);set('Téléphone',m?.[0]?.replace(/[ \-]/g,''),85);
  m=t.match(/\b(?:cin|carte\s+d['’]identit[ée])\s*[:#]?\s*([A-Z]{1,2}\s?\d{5,8})\b/i);
  if(m){out.fields['CIN (masquée)']=maskCin(m[1]);out.confidence['CIN (masquée)']=90}
  m=t.match(/\b(?:tf|titre\s+foncier)\s*[:#]?\s*([0-9]+\/[0-9]+|[A-Z0-9\-\/]+)/i);set('Titre foncier',m?.[1],80);
  m=t.match(/\blot\s*(?:n[°o])?\s*[:#]?\s*([A-Z0-9\-]+)/i);set('Lot',m?.[1],75);
  m=t.match(/surface[^0-9]{0,15}([0-9]+(?:[.,][0-9]+)?)\s*m/i);set('Surface m²',m?.[1]?.replace(',','.'),80);
  const vals=Object.values(out.confidence);
  out.overall=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0;
  out.critical=Object.entries(out.confidence).filter(([,c])=>c<80).map(([k])=>k);
  if(!out.fields['Référence'])out.warnings.push('Référence non détectée : saisie manuelle requise');
  if(!out.fields['Montant TTC']&&!out.fields['Montant HT'])out.warnings.push('Aucun montant détecté');
  return out;
}
window.DIAVICIN_OCR={extract,maskCin};
})();
