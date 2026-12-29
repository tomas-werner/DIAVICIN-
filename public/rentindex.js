// DIAVICIN Locatif — indexation & prorata paramétrés, plan de quittances, règles à valider par la société.
(function(){
function indexedRent(loyerCents,indiceDepart,indiceArrivee){if(!indiceDepart)return{ok:false,reason:'Indice de départ manquant'};
 return{ok:true,loyerCents:Math.round(loyerCents*indiceArrivee/indiceDepart)}}
function prorata(loyerCents,joursOccupes,joursMois){if(!joursMois)return 0;return Math.round(loyerCents*joursOccupes/joursMois)}
function build(entries){let baux=0,loyersCents=0,depotsCents=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(!/bail|locataire|loyer/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;baux++;
 const l=Number(String(r['Loyer mensuel']||'').replace(/\s/g,'').replace(',','.'));if(Number.isFinite(l))loyersCents+=Math.round(l*100);
 const d=Number(String(r['Dépôt garantie']||'').replace(/\s/g,'').replace(',','.'));if(Number.isFinite(d))depotsCents+=Math.round(d*100)}
return{baux,loyersCents,depotsCents}}
const api={build,indexedRent,prorata};if(typeof window!=='undefined')window.DIAVICIN_RENTINDEX=api;if(typeof module!=='undefined')module.exports=api;})();
