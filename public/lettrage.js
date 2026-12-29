// DIAVICIN Lettrage comptable proposé — paires débit/crédit même compte et montant, validation humaine.
(function(){
const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function build(entries){const lines=[];
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();if(!/écriture|ecriture|journal|lettrage|auxiliaire/.test(s))continue;const r=e.record||{};
 if(['Annulé','Rejeté'].includes(r.Statut))continue;
 lines.push({reference:r.Référence||'',compte:r.Compte||r['Compte comptable']||'',debit:cents(r.Débit||r.Debit),credit:cents(r.Crédit||r.Credit)})}
const used=new Set(),rows=[];
for(let i=0;i<lines.length;i++){if(used.has(i)||!lines[i].debit)continue;
 for(let j=0;j<lines.length;j++){if(i===j||used.has(j))continue;
  if(lines[j].credit===lines[i].debit&&lines[j].compte===lines[i].compte){used.add(i);used.add(j);
   rows.push({compte:lines[i].compte,debitRef:lines[i].reference,creditRef:lines[j].reference,montantCents:lines[i].debit,statut:'Lettrage proposé à valider'});break}}}
return{lines:lines.length,proposals:rows.length,unmatched:lines.length-used.size,rows}}
const api={build,cents};if(typeof window!=='undefined')window.DIAVICIN_LETTRAGE=api;if(typeof module!=='undefined')module.exports=api;})();
