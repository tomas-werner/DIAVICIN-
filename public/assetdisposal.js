// DIAVICIN lot 128 — cessions d'immobilisations préparées, plus/moins-value centimes exacts, aucune écriture automatique.
(function(){const cents=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0};
function disposal(r){r=r||{};const brute=cents(r['Valeur brute']??r['Valeur acquisition']);const amort=cents(r['Amortissements cumulés']??r.Amortissements);const vnc=brute-amort;const prix=cents(r['Prix de cession']??r['Prix cession']);
return{vncCents:vnc,prixCents:prix,plusValueCents:prix-vnc,incomplet:!brute||!prix,sansApprobation:!/oui|valid|approuv/i.test(String(r.Approbation||'')),sansPieces:!/oui|complet/i.test(String(r.Pièces||r['Pièces complètes']||''))}}
function build(entries){let cessions=0,incompletes=0,sansApprobation=0,sansPieces=0,vncCents=0,prixCents=0,plusValueCents=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/immobilisation|cession|actif/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;const x=disposal(r);cessions++;if(x.incomplet)incompletes++;if(x.sansApprobation)sansApprobation++;if(x.sansPieces)sansPieces++;vncCents+=x.vncCents;prixCents+=x.prixCents;plusValueCents+=x.plusValueCents}
return{cessions,incompletes,sansApprobation,sansPieces,vncCents,prixCents,plusValueCents,auto:0,mention:'Cessions préparées : VNC et plus/moins-value en centimes exacts depuis les saisies, pièces/approbations à compléter, aucune écriture automatique.'}}
const api={build,disposal};if(typeof window!=='undefined')window.DIAVICIN_ASSETDISPOSAL=api;if(typeof module!=='undefined')module.exports=api;})();
