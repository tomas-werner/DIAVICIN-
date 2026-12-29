// DIAVICIN Juridique / Assurances — contentieux, assurances, CNDP, contrats — depuis saisies, lecture seule, rien d'inventé.
(function(){
const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function kind(e){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();if(/contentieux|contrats fournisseurs/.test(s))return'Contentieux & contrats';if(/assurances|conformité cndp/.test(s))return'Assurances & CNDP';return null}
function build(entries,today){const now=today?new Date(today+'T00:00:00Z'):new Date();const counts={'Contentieux & contrats':0,'Assurances & CNDP':0};let totalCents=0,validatedCents=0,overdue=0,total=0;const rows=[];
for(const e of entries||[]){const k=kind(e);if(!k)continue;const r=e.record||{};if(['Annulé','Rejeté'].includes(r.Statut))continue;total++;counts[k]++;const ttc=cents(r['Montant TTC']);totalCents+=ttc;if(['Validé','Clôturé'].includes(r.Statut))validatedCents+=ttc;const due=r.Échéance&&new Date(r.Échéance+'T00:00:00Z')<now&&!['Validé','Clôturé'].includes(r.Statut);if(due)overdue++;rows.push({reference:r.Référence||'',libelle:r.Libellé||'',kind:k,statut:r.Statut||'',echeance:r.Échéance||'',ttcCents:ttc,overdue:!!due})}
rows.sort((a,b)=>(b.overdue-a.overdue)||String(a.echeance||'9999').localeCompare(String(b.echeance||'9999')));return{counts,totalCents,validatedCents,pendingCents:totalCents-validatedCents,overdue,total,rows}}
const api={build,kind,cents};if(typeof window!=='undefined')window.DIAVICIN_LEGALRISK=api;if(typeof module!=='undefined')module.exports=api;})();
