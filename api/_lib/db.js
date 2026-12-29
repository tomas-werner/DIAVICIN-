// Couche base DIAVICIN — prête pour Neon/Supabase, fail-closed sans DATABASE_URL.
// Aucune écriture volatile présentée comme durable. Requêtes paramétrées uniquement,
// contexte tenant app.company_id par transaction (RLS), idempotence par clé unique.
export const dbConfigured=(env=process.env)=>Boolean(env.DATABASE_URL);
export function buildInsertRecord({companyId,module,form,data,amountHt,vatRate,amountTtc,createdBy,idempotencyKey}){
  return {text:`insert into records(company_id,module,form,status,data,amount_ht,vat_rate,amount_ttc,created_by,idempotency_key)
    values($1,$2,$3,'Brouillon',$4::jsonb,$5,$6,$7,$8,$9)
    on conflict(idempotency_key) where idempotency_key is not null do nothing returning id,status,created_at`,
    values:[companyId,module,form,JSON.stringify(data||{}),amountHt??null,vatRate??null,amountTtc??null,createdBy??null,idempotencyKey]};
}
export function buildListRecords({companyId,module,form,status,limit=50,offset=0}){
  const lim=Math.min(200,Math.max(1,Number(limit)||50)),off=Math.max(0,Number(offset)||0);
  return {text:`select id,module,form,status,data,amount_ttc,created_at,updated_at from records
    where company_id=$1 and ($2::text is null or module=$2) and ($3::text is null or form=$3)
    and ($4::text is null or status=$4) order by created_at desc limit $5 offset $6`,
    values:[companyId,module||null,form||null,status||null,lim,off]};
}
export const tenantContextSql="select set_config('app.company_id',$1,true)";
export async function withDb(env,fn){
  if(!dbConfigured(env))return {ok:false,error:'base_non_configuree',detail:'DATABASE_URL Neon en saisie sécurisée / env chiffrée.'};
  // Branchement pilote pg/Neon serverless à l'activation (dépendance ajoutée alors,
  // après preuve tenant A/B) : ici on refuse proprement plutôt que simuler.
  return {ok:false,error:'pilote_base_a_activer',detail:'DATABASE_URL présente : activer le pilote et prouver RLS tenant A/B avant écriture.'};
}
