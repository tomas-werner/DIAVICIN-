// DIAVICIN Stock immobilier — grille des lots par étage — lot 77, local, validation humaine.
(function(){
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const num=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:null};
function build(entries){const floors=new Set();let lots=0,disponibles=0,reservesVendus=0,surface=0,sansEtage=0,sansSurface=0;
for(const e of entries||[]){const r=e.record||{};const x=norm(e.module+' '+e.form);if(!/stock|lot|residence|disponibilite/.test(x)||/reservation|vefa|vente/.test(x))continue;if(['Annulé','Rejeté'].includes(r.Statut))continue;lots++;const f=r['Étage']??r.Etage??r.Niveau;if(f!==undefined&&String(f).trim())floors.add(String(f).trim());else sansEtage++;const s=num(r['Surface m²']??r.Surface);if(s!==null&&s>0)surface+=s;else sansSurface++;const st=norm(r['État du lot']??r.Statut);if(/disponible|libre/.test(st))disponibles++;if(/reserve|option|vendu|vefa/.test(st))reservesVendus++}
return{lots,etages:floors.size,disponibles,reservesVendus,surfaceM2:Math.round(surface*100)/100,sansEtage,sansSurface,mention:'Grille calculée sur les saisies ; historique des statuts et verrou transactionnel anti-double-réservation restent à prouver sur base serveur'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_LOTGRID=api;if(typeof module!=='undefined')module.exports=api;})();
