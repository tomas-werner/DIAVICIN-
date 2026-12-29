// DIAVICIN lot 130 — performance/accessibilité mesurées localement, recette signée = 0, aucun cache ajouté sans preuve.
(function(){function audit(html){const h=String(html||'');const count=re=>(h.match(re)||[]).length;
return{sections:count(/<section\b/gi),scripts:count(/<script\b/gi),ariaLive:count(/aria-live=/gi),skipLink:/class="skip"/.test(h),labels:count(/<label\b/gi),imgSansAlt:count(/<img(?![^>]*\balt=)[^>]*>/gi),signe:0,auto:0,mention:'Mesure locale performance/accessibilité : skip link, aria-live et labels comptés ; recette clavier/zoom/mobile signée par Yassine = 0, aucun cache ajouté sans preuve de lenteur.'}}
function measure(fn){const t0=Date.now();const result=fn();return{ms:Date.now()-t0,result}}
const api={audit,measure};if(typeof window!=='undefined')window.DIAVICIN_PERFA11Y=api;if(typeof module!=='undefined')module.exports=api;})();
