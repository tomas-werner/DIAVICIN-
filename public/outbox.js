// DIAVICIN Notifications / outbox locale — file de relances à envoyer manuellement, aucun envoi automatique.
(function(){
function key(s){let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return 'NTF-'+h.toString(16)}
function build(entries,today){const now=today?new Date(today+'T00:00:00Z'):new Date();const seen=new Set();const rows=[];
for(const e of entries||[]){const r=e.record||{};if(['Annulé','Rejeté','Clôturé','Validé'].includes(r.Statut))continue;
 const due=r.Échéance?new Date(r.Échéance+'T00:00:00Z'):null;const overdue=due&&due<now;
 let type=null,prio='Normale';
 if(overdue){type='Relance échéance dépassée';prio='Haute'}else if(r.Statut==='En attente validation'){type='Validation en attente'}else continue;
 const id=key(type+'|'+(e.module||'')+'|'+(e.form||'')+'|'+(r.Référence||''));
 if(seen.has(id))continue;seen.add(id);
 rows.push({id,type,priorite:prio,reference:r.Référence||'',libelle:r.Libellé||'',responsable:r.Responsable||'',echeance:r.Échéance||'',canal:'manuel (e-mail/SMS/WhatsApp à choisir)',statut:'À envoyer manuellement',texte:'Bonjour, merci de traiter « '+(r.Libellé||r.Référence||'dossier')+' »'+(r.Échéance?' (échéance '+r.Échéance+')':'')+'.'})}
rows.sort((a,b)=>(a.priorite===b.priorite?String(a.echeance||'9999').localeCompare(String(b.echeance||'9999')):a.priorite==='Haute'?-1:1));
return{total:rows.length,hautes:rows.filter(r=>r.priorite==='Haute').length,rows}}
const api={build,key};if(typeof window!=='undefined')window.DIAVICIN_OUTBOX=api;if(typeof module!=='undefined')module.exports=api;})();
