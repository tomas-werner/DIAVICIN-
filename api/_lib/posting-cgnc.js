// Posting CGNC préparé DIAVICIN (lot 241) — plan seulement, zéro écriture.
// Comptes/période/pièce saisis par la société, aucun compte ni taux inventé.
export function preparePosting(input={}){
  const errors=[];const lines=input.lines||[];
  if(!input.companyId)errors.push('societe_requise');
  if(!input.period)errors.push('periode_requise');
  if(input.periodStatus==='Clôturée')errors.push('periode_cloturee');
  if(!input.documentRef)errors.push('piece_requise');
  if(!input.createdBy||!input.approver)errors.push('acteurs_requis');
  if(input.createdBy&&input.createdBy===input.approver)errors.push('separation_des_taches');
  let debit=0,credit=0;
  for(const l of lines){
    if(!l.account)errors.push('compte_requis');
    if(!Number.isInteger(l.debitCents)||!Number.isInteger(l.creditCents)||l.debitCents<0||l.creditCents<0)errors.push('montants_centimes_requis');
    else{debit+=l.debitCents;credit+=l.creditCents;}
  }
  if(lines.length<2)errors.push('deux_lignes_minimum');
  if(debit!==credit||debit===0)errors.push('ecriture_desequilibree');
  return{ok:errors.length===0,errors,debitCents:debit,creditCents:credit,status:'prepare_a_valider',writePerformed:false,postingPerformed:false};
}
