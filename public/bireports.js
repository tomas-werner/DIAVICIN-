// DIAVICIN lot 122 — constructeur de rapports BI préparé, plan seulement, centimes exacts.
(function(){function cents(v){const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0}
function build(entries){let rapports=0,incomplets=0;const parModule=new Map();let ttcCents=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(['Annulé','Rejeté'].includes(r.Statut))continue;
if(/rapport|bi|tableau de bord|reporting/.test(s)){rapports++;if(!(r.Source||r.Dimensions||r.Mesures))incomplets++}
const c=cents(r['Montant TTC']??r.TTC);if(c){ttcCents+=c;parModule.set(e.module||'nd',(parModule.get(e.module||'nd')||0)+c)}}
return{rapports,incomplets,dimensions:parModule.size,ttcCents,auto:0,mention:'Rapports préparés en plan depuis les saisies : aucune planification, aucun envoi ni entrepôt BI automatique.'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_BIREPORTS=api;if(typeof module!=='undefined')module.exports=api;})();
