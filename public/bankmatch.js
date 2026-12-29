// DIAVICIN Rapprochement bancaire proposé scoré — propositions seulement, validation humaine, zéro lettrage automatique.
(function(){
const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function side(e){const s=norm((e.module||'')+' '+(e.form||''));if(/releve|rapprochement/.test(s))return'bank';if(/encaissement|decaissement|paiement|appel de fonds|virement|cheque/.test(s))return'book';return null}
function score(b,k){let sc=0;const ba=Math.abs(cents(b.record['Montant TTC'])),ka=Math.abs(cents(k.record['Montant TTC']));
 if(ba&&ba===ka)sc+=60;else if(ba&&ka&&Math.abs(ba-ka)<=100)sc+=30;else return 0;
 const bd=b.record.Date||b.record.Échéance,kd=k.record.Date||k.record.Échéance;
 if(bd&&kd){const d=Math.abs((new Date(bd)-new Date(kd))/86400000);if(d===0)sc+=25;else if(d<=3)sc+=15;else if(d<=7)sc+=5}
 const bt=new Set(norm(b.record.Libellé+' '+b.record.Référence).split(/\W+/).filter(w=>w.length>2));
 for(const w of norm(k.record.Libellé+' '+k.record.Référence).split(/\W+/))if(bt.has(w))sc+=5;
 return Math.min(sc,100)}
function build(entries){const bank=[],book=[];for(const e of entries||[]){if(['Annulé','Rejeté'].includes((e.record||{}).Statut))continue;const s=side(e);if(s==='bank')bank.push(e);else if(s==='book')book.push(e)}
 const used=new Set(),rows=[];
 for(const b of bank){let best=null;for(let i=0;i<book.length;i++){if(used.has(i))continue;const sc=score(b,book[i]);if(sc>=60&&(!best||sc>best.score))best={i,score:sc}}
  if(best){used.add(best.i);rows.push({bankRef:b.record.Référence||'',bookRef:book[best.i].record.Référence||'',libelle:b.record.Libellé||'',score:best.score,ttcCents:Math.abs(cents(b.record['Montant TTC'])),statut:'Proposition à valider'})}}
 return{bank:bank.length,book:book.length,proposals:rows.length,unmatchedBank:bank.length-rows.length,unmatchedBook:book.length-used.size,rows}}
const api={build,score,cents};if(typeof window!=='undefined')window.DIAVICIN_BANKMATCH=api;if(typeof module!=='undefined')module.exports=api;})();
