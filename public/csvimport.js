// DIAVICIN import CSV — revue humaine, doublons bloquants, zéro écriture automatique.
(function(){
function parseCsv(text){
  const rows=[];let row=[],cell='',q=false;const s=String(text||'').replace(/^\uFEFF/,'');
  const delim=(s.split(/\r?\n/)[0]||'').includes(';')?';':',';
  for(let i=0;i<s.length;i++){const c=s[i];
    if(q){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"')q=true;
    else if(c===delim){row.push(cell.trim());cell=''}
    else if(c==='\n'){row.push(cell.trim());cell='';if(row.some(x=>x!==''))rows.push(row);row=[]}
    else if(c!=='\r')cell+=c;}
  row.push(cell.trim());if(row.some(x=>x!==''))rows.push(row);
  if(rows.length<2)return{headers:rows[0]||[],records:[],errors:['En-tête + au moins une ligne requis']};
  const headers=rows[0],records=[],errors=[];
  rows.slice(1).forEach((r,idx)=>{const o={};headers.forEach((h,j)=>o[h]=r[j]??'');
    if(!o['Référence']||!o['Libellé'])errors.push('Ligne '+(idx+2)+' : Référence/Libellé requis');
    else records.push(o);});
  return{headers,records,errors};
}
function planImport(records,existingRefs){
  const seen=new Set(existingRefs||[]),ok=[],duplicates=[];
  for(const r of records||[]){if(seen.has(r['Référence']))duplicates.push(r['Référence']);
    else{seen.add(r['Référence']);ok.push({...r,Statut:r.Statut||'Brouillon'})}}
  return{ok,duplicates,blocked:duplicates.length>0};
}
const api={parseCsv,planImport};
if(typeof window!=='undefined')window.DIAVICIN_CSV=api;
if(typeof module!=='undefined')module.exports=api;
})();
