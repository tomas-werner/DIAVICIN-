// DIAVICIN lot 93 — copié/adapté de DIAVIFIN backend/form_workbench.py (12 formulaires utiles), local, validation humaine.
(function(){
const FORMS=[["quick_entry","Saisie rapide pièce","date,tiers,compte,libellé,montant,devise,pièce"],["ocr_review","Revue OCR document","document,page,champ,valeur,confiance,critique"],["import_review","Revue import lignes","fichier,ligne,compte,montant,erreur,doublon"],["duplicate_resolution","Résolution doublons","clé,occurrences,montant,date,décision"],["bank_reconciliation","Rapprochement bancaire","date,banque,libellé,montant,rapproché"],["approval_inbox","Boîte d'approbation","demandeur,type,montant,risque,échéance"],["exception_queue","File d'exceptions","code,gravité,formulaire,champ,message"],["closing_checklist","Checklist clôture","période,tâche,responsable,preuve,statut"],["payment_preparation","Préparation paiements","fournisseur,échéance,montant,iban_masqué,retenue"],["receivable_followup","Relances créances","client,ancienneté,solde,dernier_contact,niveau"],["fixed_asset_intake","Entrée immobilisation","désignation,date,montant,durée,compte"],["tax_control","Contrôle fiscal/taxes","période,taxe,base,taux,montant,écart"]];
const CATALOG=FORMS.map(([code,label,f])=>({code,label,fields:f.split(","),overlay:true,filters:["search","status","assignee","period","critical_only","duplicates_only"],sorts:["priority","date","amount","label","confidence"],bulkActions:["approve","reject","return","assign"],humanValidationRequired:true}));
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function query(records,o={}){let rows=[...(records||[])];
 if(o.search)rows=rows.filter(r=>norm(Object.values(r).join(" ")).includes(norm(o.search)));
 if(o.status)rows=rows.filter(r=>(r.status||"pending")===o.status);
 if(o.assignee)rows=rows.filter(r=>r.assignee===o.assignee);
 if(o.period)rows=rows.filter(r=>String(r.period||r.date||"").startsWith(o.period));
 if(o.criticalOnly)rows=rows.filter(r=>r.critical);
 if(o.duplicatesOnly)rows=rows.filter(r=>r.duplicate);
 const sort=o.sort||"priority";
 rows.sort((a,b)=>sort==="date"?String(a.date||"").localeCompare(String(b.date||"")):sort==="amount"?Math.abs(b.amountCents||0)-Math.abs(a.amountCents||0):sort==="label"?norm(a.label).localeCompare(norm(b.label)):sort==="confidence"?(a.confidence??1)-(b.confidence??1):((b.critical?1:0)-(a.critical?1:0)||(b.duplicate?1:0)-(a.duplicate?1:0)||(a.confidence??1)-(b.confidence??1)));
 const pageSize=Math.max(1,Math.min(100,o.pageSize||20)),pages=Math.max(1,Math.ceil(rows.length/pageSize)),page=Math.max(1,Math.min(pages,o.page||1));
 const counts={};for(const s of["pending","approved","rejected","returned"])counts[s]=(records||[]).filter(r=>(r.status||"pending")===s).length;
 return{total:rows.length,page,pages,pageSize,items:rows.slice((page-1)*pageSize,page*pageSize),counts};}
function bulkPlan(records,ids,action,actor,reason=""){if(!["approve","reject","return","assign"].includes(action))throw new Error("action");
 const by=new Map((records||[]).map(r=>[String(r.id),r])),items=(ids||[]).map(id=>{const r=by.get(String(id));
  if(!r)return{id,ok:false,reason:"introuvable"};
  if(action==="approve"&&r.createdBy===actor)return{id,ok:false,reason:"séparation des tâches"};
  if(action==="approve"&&r.critical&&!r.reviewed)return{id,ok:false,reason:"critique non relu"};
  if(["reject","return"].includes(action)&&!String(reason).trim())return{id,ok:false,reason:"motif requis"};
  return{id,ok:true,action,actor,reason};});
 return{writePerformed:false,humanValidationRequired:true,ready:items.length>0&&items.every(x=>x.ok),items};}
function build(entries){const rows=(entries||[]).filter(e=>!["Annulé","Rejeté"].includes((e.record||{}).Statut));
 return{formulaires:CATALOG.length,champs:CATALOG.reduce((a,f)=>a+f.fields.length,0),saisies:rows.length,actions:4,mention:"Atelier copié/adapté de DIAVIFIN : 12 formulaires utiles en overlay, recherche/filtres/tris/pagination, actions en lot en plan seulement, séparation des tâches, validation humaine, zéro écriture automatique."};}
const api={CATALOG,query,bulkPlan,build};if(typeof window!=="undefined")window.DIAVICIN_WORKBENCH=api;if(typeof module!=="undefined")module.exports=api;})();
