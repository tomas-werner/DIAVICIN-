// DIAVICIN Contrôle de gestion — écarts prix et volume — lot 80, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const num=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
function build(entries){let lignes=0,ecartPrix=0,ecartVolume=0,incompletes=0;
for(const e of entries||[]){const r=e.record||{};const x=norm(e.module+' '+e.form);if(!/controle|budget|ecart|analytique|rentabilite/.test(x))continue;if(['Annulé','Rejeté'].includes(r.Statut))continue;const pb=num(r['Prix budget']??r['Prix unitaire budget']);const pr=num(r['Prix réel']??r['Prix reel']??r['Prix unitaire réel']);const qb=num(r['Quantité budget']??r['Quantite budget']);const qr=num(r['Quantité réelle']??r['Quantite reelle']);if([pb,pr,qb,qr].some(v=>v===null)){incompletes++;continue}lignes++;ecartPrix+=(pr-pb)*qr;ecartVolume+=(qr-qb)*pb}
const ecartPrixCents=Math.round(ecartPrix*100),ecartVolumeCents=Math.round(ecartVolume*100);return{lignes,ecartPrixCents,ecartVolumeCents,ecartTotalCents:ecartPrixCents+ecartVolumeCents,incompletes,mention:'Décomposition prix/volume sur prix et quantités saisis ; axes analytiques et coûts indirects serveur restent à valider'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_PRICEVOLUME=api;if(typeof module!=='undefined')module.exports=api;})();
