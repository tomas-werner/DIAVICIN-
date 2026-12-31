// UX-P1 : présentation uniquement. Aucun changement de données, droits ou workflow.
(function(){
function groupFields(defs,blocks){
  const groups=(blocks||[]).map(([id,name])=>({id,name,fields:[]}));
  const byId=new Map(groups.map(g=>[g.id,g]));
  const explicit=new Map();
  for(const [id,,names] of blocks||[])for(const name of names)if(!explicit.has(name))explicit.set(name,id);
  // Les références communes à deux blocs ne doivent jamais produire deux contrôles.
  explicit.set('Statut','validation');
  const extra=[
    ['responsabilite',/responsable|intervenant|matricule|poste|entreprise/i],
    ['temps',/date|échéance|echeance|délai|delai/i],
    ['organisation',/société|societe|programme|projet|bâtiment|batiment|centre de coût|fournisseur|acquéreur|client|locataire|bien|copropriété|marché|notaire/i],
    ['documents',/document|fichier|sha-256|titre foncier/i],
    ['validation',/priorité|priorite|validation|consentement|confiance/i],
    ['finance',/montant|tva|prix|budget|salaire|loyer|dépôt|depot|séquestre|sequestre|retenue|devise|banque|paiement/i]
  ];
  for(const def of defs||[]){
    const id=explicit.get(def.name)||extra.find(([,re])=>re.test(def.name))?.[0]||'technique';
    (byId.get(id)||byId.get('technique')||groups[0])?.fields.push(def);
  }
  return groups;
}
function contrast(a,b){
  const luminance=hex=>{
    const v=hex.replace('#','').match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return .2126*v[0]+.7152*v[1]+.0722*v[2];
  };
  const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
function makeResponsive(table){
  const head=table.tHead;
  if(!head||head.rows.length!==1)return false;
  const headers=[...head.rows[0].cells];
  if(!headers.length||headers.some(c=>c.colSpan!==1||c.rowSpan!==1))return false;
  const rows=[...table.tBodies].flatMap(b=>[...b.rows]);
  if(rows.some(r=>r.cells.length!==headers.length||[...r.cells].some(c=>c.colSpan!==1||c.rowSpan!==1)))return false;
  table.classList.add('responsive-table');
  // Rôles explicites : la mise en cartes CSS mobile conserve le sens du tableau.
  table.setAttribute('role','table');head.setAttribute('role','rowgroup');head.rows[0].setAttribute('role','row');
  headers.forEach(c=>{c.setAttribute('role','columnheader');c.setAttribute('scope','col');});
  for(const body of table.tBodies)body.setAttribute('role','rowgroup');
  for(const row of rows){
    row.setAttribute('role','row');
    [...row.cells].forEach((cell,i)=>{
      cell.setAttribute('role','cell');
      cell.dataset.label=headers[i].textContent.trim();
    });
  }
  return true;
}
function watchTables(root){
  const refresh=node=>{
    if(node.nodeType!==1)return;
    const table=node.closest('table');
    if(table)makeResponsive(table);
    node.querySelectorAll('table').forEach(makeResponsive);
  };
  refresh(root);
  const observer=new MutationObserver(records=>{
    const changed=new Set();
    for(const record of records){if(record.target.nodeType===1)changed.add(record.target);for(const node of record.addedNodes)if(node.nodeType===1)changed.add(node);}
    changed.forEach(refresh);
  });
  observer.observe(root,{childList:true,subtree:true});
  return observer;
}
const api={groupFields,contrast,makeResponsive,watchTables};
if(typeof window!=='undefined')window.DIAVICIN_UXP1=api;
if(typeof module!=='undefined')module.exports=api;
})();
