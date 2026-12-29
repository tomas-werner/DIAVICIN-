// Workflows DIAVICIN — transitions, séparation des tâches, validation, argent en centimes.
export const TRANSITIONS={
  submit:{from:['Brouillon','Rejeté'],to:'En attente validation',perm:'submit'},
  approve:{from:['En attente validation'],to:'Validé',perm:'approve',notCreator:true},
  reject:{from:['En attente validation'],to:'Rejeté',perm:'reject',notCreator:true,reason:true},
  return:{from:['En attente validation','Rejeté'],to:'Brouillon',perm:'reject',reason:true},
  close:{from:['Validé'],to:'Clôturé',perm:'approve'},
  cancel:{from:['Brouillon','En cours','En attente validation','Validé'],to:'Annulé',perm:'approve',reason:true},
};
export function transition(record,action,user,reason='',now=new Date().toISOString()){
  const t=TRANSITIONS[action];
  if(!t)return{ok:false,error:'action_inconnue'};
  if(!t.from.includes(record.status))return{ok:false,error:'transition_refusee',from:record.status,action};
  if(t.reason&&!String(reason).trim())return{ok:false,error:'motif_requis'};
  if(t.notCreator&&record.createdBy&&user?.email&&record.createdBy===user.email)return{ok:false,error:'separation_des_taches'};
  const next={...record,status:t.to,version:(record.version||1)+1,updatedAt:now,
    history:[...(record.history||[]),{action,from:record.status,to:t.to,by:user?.email||'local',role:user?.role||'local',reason:String(reason||''),at:now}]};
  return{ok:true,record:next};
}
export const toCents=v=>{const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):null;};
export function computeTtc(ht,vatRate){const h=toCents(ht);if(h===null)return null;
  const rate=Number(String(vatRate??'0').replace(',','.'))||0;
  return (Math.round(h*(10000+Math.round(rate*100))/10000)/100).toFixed(2);}
export function validateRecord(data){
  const errors=[];
  if(!String(data?.['Libellé']||'').trim())errors.push('Libellé requis');
  if(!String(data?.['Référence']||'').trim())errors.push('Référence requise');
  for(const f of['Montant HT','Montant TTC'])if(data?.[f]!==''&&data?.[f]!=null&&toCents(data[f])===null)errors.push(f+' invalide');
  if(data?.['Date']&&data?.['Échéance']&&data['Échéance']<data['Date'])errors.push('Échéance avant la date');
  return errors;
}
export function idempotencyKey(module,form,data){
  return [module,form,data?.['Référence']||'',data?.['Libellé']||'',data?.['Montant TTC']||''].join('|').toLowerCase();
}
