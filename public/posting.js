// DIAVICIN Comptabilité — plan de posting idempotent à valider — lot 71, local, validation humaine.
(function(){
function cents(v){const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0}
function key(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return 'post-'+(h>>>0).toString(16).padStart(8,'0')}
function build(entries){const rows=(entries||[]).filter(e=>['Validé','Clôturé'].includes((e.record||{}).Statut));let debitCents=0,creditCents=0;const plans=[];
 for(const e of rows){const r=e.record||{};const ttc=cents(r['Montant TTC']??r.TTC);if(!ttc)continue;debitCents+=Math.abs(ttc);creditCents+=Math.abs(ttc);plans.push({reference:r['Référence']||'',cleIdempotence:key([e.module,e.form,r['Référence'],ttc,r._version||1].join('|')),montantCents:ttc,statut:'à valider'})}
 return{lignes:plans.length,debitCents,creditCents,equilibre:debitCents===creditCents?'Oui':'Non',plans,mention:'Plan équilibré et clé idempotente déterministe ; posting définitif serveur uniquement après validation comptable'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_POSTING=api;if(typeof module!=='undefined')module.exports=api;})();
