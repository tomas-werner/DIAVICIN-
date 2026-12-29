// DIAVICIN SaaS provisioning tenant — quotas/limites paramétrés, séparation admin éditeur/client.
(function(){
function checkQuota(usage,limits){const rows=Object.keys(limits||{}).map(k=>({ressource:k,usage:usage?.[k]||0,limite:limits[k],
 pct:limits[k]?Math.round((usage?.[k]||0)/limits[k]*1000)/10:null,depassement:(usage?.[k]||0)>limits[k]}));
 return{rows,depassements:rows.filter(r=>r.depassement).length}}
function build(entries){let tenants=0,licences=0,support=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(/tenant/.test(s))tenants++;if(/licence|abonnement/.test(s))licences++;
 if(/support/.test(s)&&!['Clôturé','Annulé'].includes(r.Statut))support++}
return{tenants,licences,supportOuvert:support}}
const api={build,checkQuota};if(typeof window!=='undefined')window.DIAVICIN_TENANT=api;if(typeof module!=='undefined')module.exports=api;})();
