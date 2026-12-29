// DIAVICIN aperçu d'écritures comptables — plan équilibré, zéro écriture automatique.
// Comptes par défaut modifiables par la société ; ne remplace ni expert-comptable ni validation humaine.
(function(){
const cents=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0};
const DEFAULTS={client:'3421',fournisseur:'4411',produit:'7111',charge:'6121',tvaCollectee:'4455',tvaDeductible:'3455',banque:'5141',sequestre:'5148',personnel:'4432',etat:'4456'};
function kind(e){
 const s=((e.module||'')+' '+(e.form||'')).toLowerCase();
 if(/paie|bulletin|cnss|amo/.test(s))return'paie';
 if(/fiscal|tva|déclaration|taxe/.test(s))return'fiscal';
 if(/achat|commande|fournisseur|chantier|situation travaux/.test(s))return'achat';
 if(/vente|vefa|appel de fonds|encaissement|réservation/.test(s))return'vente';
 return'autre';
}
function build(entries,accounts){
 const A={...DEFAULTS,...(accounts||{})};const lines=[];const issues=[];let scanned=0;
 for(const e of entries||[]){
  const r=e.record||{};if(!['Validé','Clôturé'].includes(r.Statut))continue;
  const ht=cents(r['Montant HT']),ttc=cents(r['Montant TTC']);
  const tva=ttc&&ht?ttc-ht:Math.round(ht*(Number(r['TVA %'])||0)/100);
  if(!ht&&!ttc)continue;scanned++;
  const total=ttc||ht+tva;
  if(ht&&ttc&&Math.abs(ht+tva-ttc)>1)issues.push({reference:r.Référence||'',message:'HT + TVA différent du TTC'});
  const k=kind(e);const ref=r.Référence||'';
  const add=(compte,libelle,debit,credit)=>{if(debit||credit)lines.push({reference:ref,kind:k,compte,libelle,debitCents:debit,creditCents:credit,form:e.form||''})};
  if(k==='vente'){add(A.client,'Client / acquéreur',total,0);add(A.produit,'Produit / avance HT',0,ht||total-tva);add(A.tvaCollectee,'TVA collectée',0,tva);}
  else if(k==='achat'){add(A.charge,'Charge / travaux HT',ht||total-tva,0);add(A.tvaDeductible,'TVA déductible',tva,0);add(A.fournisseur,'Fournisseur',0,total);}
  else if(k==='paie'){add(A.charge,'Charges de personnel',total,0);add(A.personnel,'Personnel / organismes',0,total);}
  else if(k==='fiscal'){add(A.etat,'État / taxes',total,0);add(A.banque,'Banque',0,total);}
  else{add(A.banque,'Banque / suspense à qualifier',total,0);add(A.produit,'Produit / suspense à qualifier',0,total);}
 }
 const debit=lines.reduce((a,x)=>a+x.debitCents,0),credit=lines.reduce((a,x)=>a+x.creditCents,0);
 return{lines,issues,scanned,debitCents:debit,creditCents:credit,balanced:debit===credit,accounts:A};
}
const api={build,cents,DEFAULTS,kind};
if(typeof window!=='undefined')window.DIAVICIN_ACCOUNTING=api;
if(typeof module!=='undefined')module.exports=api;
})();
