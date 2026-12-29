// DIAVICIN Intégrité des relations — références orphelines — lot 69, local, validation humaine.
(function(){
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
function build(entries){const list=entries||[];const refs=new Set(list.map(e=>norm((e.record||{})['Référence'])).filter(Boolean));const keys=['programme','lot','client','acquereur','tiers','fournisseur','projet','dossier','contrat','bien','residence','batiment'];let liens=0,orphelins=0;const details=[];
 for(const e of list){const r=e.record||{};for(const [k,v] of Object.entries(r)){const nk=norm(k);if(!keys.some(x=>nk.includes(x))||nk==='reference')continue;const val=norm(v);if(!val||val.length<3)continue;liens++;if(!refs.has(val)){orphelins++;if(details.length<20)details.push({source:r['Référence']||'',champ:k,cible:String(v)})}}}
 return{references:refs.size,liens,orphelins,complets:liens-orphelins,details,mention:'Liens orphelins à vérifier humainement ; aucune relation créée ou supprimée automatiquement'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_RELATIONS=api;if(typeof module!=='undefined')module.exports=api;})();
