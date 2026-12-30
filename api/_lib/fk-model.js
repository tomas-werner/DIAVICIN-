// FK / modèle 162 préparés DIAVICIN (lot 240) — aucune migration déclarée.
// Valide un graphe de tables/relations avant Neon : FK composites tenant,
// orphelins et relations inter-tenant signalés, cible 162 non prouvée.
export const TARGET_TABLES=162;
export function validateFkGraph(tables=[],relations=[]){
  const names=new Set(tables.map(t=>t.name));const errors=[];
  for(const r of relations){
    if(!names.has(r.from))errors.push(`table_source_absente:${r.from}`);
    if(!names.has(r.to))errors.push(`table_cible_absente:${r.to}`);
    if(r.tenantScoped&&!(r.columns||[]).includes('company_id'))errors.push(`fk_composite_tenant_requise:${r.from}->${r.to}`);
    if(r.onDelete&&r.onDelete!=='restrict')errors.push(`suppression_non_restrict:${r.from}->${r.to}`);
  }
  return{ok:errors.length===0,errors,tables:tables.length,targetTables:TARGET_TABLES,remainingTables:Math.max(0,TARGET_TABLES-tables.length),migratedProven:0,writePerformed:false};
}
