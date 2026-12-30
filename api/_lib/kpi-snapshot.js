// Snapshot KPI serveur préparé DIAVICIN (lot 242) — alerte proposée seulement.
// Seuil uniquement paramétré par la société ; dénominateur nul = nd motivé.
export function prepareKpiSnapshot(input={}){
  const errors=[];
  for(const k of ['companyId','kpiCode','period','formula','source','justification','owner','validator'])if(!input[k])errors.push(`${k}_requis`);
  if(input.owner&&input.owner===input.validator)errors.push('separation_des_taches');
  const num=input.numerator,den=input.denominator;
  let value=null,status='nd';
  if(Number.isFinite(num)&&Number.isFinite(den)&&den!==0){value=num/den;status='calcule';}
  else errors.push('variables_ou_denominateur_nd');
  const threshold=input.threshold;
  const alertProposed=status==='calcule'&&Number.isFinite(threshold)&&((input.direction==='max'&&value>threshold)||(input.direction==='min'&&value<threshold));
  return{ok:errors.length===0,errors,value,status,substitution:`${num} / ${den}`,threshold:Number.isFinite(threshold)?threshold:null,alertProposed,alertSent:false,writePerformed:false};
}
