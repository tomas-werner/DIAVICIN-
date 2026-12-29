// DIAVICIN lot 126 — demandes portails externes préparées, aucune notification ni accès externe automatique.
(function(){function build(entries,today){const now=today||new Date().toISOString().slice(0,10);let demandes=0,sansDossier=0,sansConsentement=0,enRetard=0,piecesManquantes=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/portail|demande externe|acquéreur|acquereur/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;demandes++;
if(!(r['Dossier lié']||r['Dossier']||r['Référence dossier']))sansDossier++;
if(!/oui|true|accord/i.test(String(r.Consentement||'')))sansConsentement++;
const ech=r['Échéance']||r.Echeance||'';if(ech&&ech<now&&!['Traité','Clôturé','Soldé'].includes(r.Statut))enRetard++;
const pm=String(r['Pièces manquantes']||'').trim();if(pm&&!/^aucune?$/i.test(pm))piecesManquantes++}
return{demandes,sansDossier,sansConsentement,enRetard,piecesManquantes,auto:0,mention:'Demandes préparées localement : dossier lié et consentement obligatoires à vérifier humainement, aucune notification ni accès externe automatique.'}}
const api={build};if(typeof window!=='undefined')window.DIAVICIN_PORTALREQUESTS=api;if(typeof module!=='undefined')module.exports=api;})();
