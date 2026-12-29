// DIAVICIN palette de commandes — recherche insensible aux accents sur modules/formulaires.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function search(catalog,query,limit){
  const q=norm(query).trim();const out=[];
  for(const m of catalog?.modules||[]){
    if(!q||norm(m.name).includes(q))out.push({moduleId:m.id,module:m.name,form:m.forms[0],label:m.name});
    for(const f of m.forms)if(q&&norm(f+' '+m.name).includes(q))out.push({moduleId:m.id,module:m.name,form:f,label:m.name+' › '+f});
  }
  const seen=new Set();return out.filter(x=>{const k=x.moduleId+'|'+x.form;if(seen.has(k))return false;seen.add(k);return true}).slice(0,limit||20);
}
function toggleFavorite(list,moduleId,form){
  const key=moduleId+'|'+form;const arr=[...(list||[])];
  const i=arr.indexOf(key);if(i>=0)arr.splice(i,1);else arr.unshift(key);
  return arr.slice(0,30);
}
const api={search,toggleFavorite,norm};
if(typeof window!=='undefined')window.DIAVICIN_PALETTE=api;
if(typeof module!=='undefined')module.exports=api;
})();
