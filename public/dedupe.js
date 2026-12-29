// DIAVICIN Dédoublonnage tiers — groupes suspects signalés, aucune fusion automatique.
(function(){
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const digits=s=>String(s||'').replace(/\D/g,'');
function keys(r){const out=[];const name=norm(r.Libellé||r['Nom']||'');if(name.length>=4)out.push(['nom',name]);
 const email=norm(r['E-mail']||r.Email||'');if(email.includes('@')||email.length>=6)out.push(['e-mail',email]);
 const tel=digits(r['Téléphone']||r.Telephone||'');if(tel.length>=9)out.push(['téléphone',tel.slice(-9)]);
 for(const f of ['ICE','IF','Identifiant fiscal','CIN','RC']){const v=norm(r[f]||'');if(v.length>=5)out.push([f,v])}
 return out}
function build(entries){const map=new Map();
 for(const e of entries||[]){const r=e.record||{};if(['Annulé','Rejeté'].includes(r.Statut))continue;
  for(const [type,val] of keys(r)){const k=type+':'+val;if(!map.has(k))map.set(k,[]);map.get(k).push({reference:r.Référence||'',libelle:r.Libellé||'',form:e.form||''})}}
 const rows=[];for(const [k,list] of map){const uniq=[...new Map(list.map(x=>[x.reference+'|'+x.libelle,x])).values()];
  if(uniq.length>1)rows.push({critere:k.split(':')[0],valeur:k.slice(k.indexOf(':')+1),count:uniq.length,membres:uniq.map(x=>x.reference||x.libelle).join(', '),statut:'À vérifier — aucune fusion automatique'})}
 rows.sort((a,b)=>b.count-a.count);
 return{groups:rows.length,concernes:rows.reduce((a,r)=>a+r.count,0),rows}}
const api={build,keys,norm};if(typeof window!=='undefined')window.DIAVICIN_DEDUPE=api;if(typeof module!=='undefined')module.exports=api;})();
