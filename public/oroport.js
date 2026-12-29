// DIAVICIN lot 94 — copié/adapté de DIAVIFIN backend/oro_stocks_module.py, local, validation humaine, centimes exacts.
(function(){
const FORMS=[["oro_project","Projet immobilier","code,nom,ville,statut,livraison_prevue"],["oro_lot","Lot / stock immobilier","projet,code,type,surface,prix,statut,tf"],["oro_buyer","Acquéreur","nom,cin_masquee,telephone,email,consentement"],["oro_reservation","Réservation / dossier","lot,acquereur,date,statut,commercial"],["oro_vefa_schedule","Échéancier VEFA","dossier,jalon,pourcentage,montant,echeance"],["oro_payment","Paiement / appel de fonds","dossier,montant,date,mode,reference,banque"],["oro_instrument","Chèque / effet / séquestre","dossier,type,numero,banque,echeance,statut"],["oro_notary_deed","Acte notarié","dossier,reference,notaire,date,type"],["oro_land_title","Titre foncier (TF)","lot,tf,quote_part,statut,jalon"],["oro_delivery_sav","Livraison / SAV","dossier,pv_date,reserves,statut,sha256"],["oro_portal_consent","Portail acquéreur / consentement","acquereur,finalite,notice_version,horodatage"],["oro_ocr_multipage","Scan OCR contrat multi-pages","document,pages,champs,confiance,critiques"],["oro_agency_allocation","Allocation agence","projet,agence,lots,commission_base"],["oro_eoi","Expression d'intérêt (EOI)","projet,contact,lot_souhaite,statut"],["oro_commission","Commission sur encaissé débloqué","dossier,base,taux,montant,statut"],["oro_showcase","Vitrine opt-in lots","lot,public,prix_public,photos_url"],["budget_forecast","Budget prévisionnel","periode,poste,prevu,realise,ecart"],["treasury_plan","Plan de trésorerie 13 semaines","semaine,entrees,sorties,solde"],["inventory_count","Inventaire physique","article,lieu,quantite_theorique,quantite_comptee,ecart"],["contract_register","Registre des contrats","tiers,objet,debut,fin,renouvellement,alerte"]];
const CATALOG=FORMS.map(([code,label,f])=>({code,label,fields:f.split(","),module:code.startsWith("oro_")?"oro_stocks":"overlay",overlay:true,humanValidationRequired:true}));
const LOT_STATUSES=["disponible","reserve","vendu","bloque","livre"];
function lotTransition(current,target,o={}){if(!LOT_STATUSES.includes(current)||!LOT_STATUSES.includes(target))throw new Error("statut lot");
 if(["reserve","vendu"].includes(target)&&o.hasOpenFile)return{ok:false,reason:"double vente: dossier ouvert existant",writePerformed:false};
 if(!o.approved)return{ok:false,reason:"approbation humaine requise",writePerformed:false};
 return{ok:true,from:current,to:target,writePerformed:false,humanValidationRequired:true};}
function vefaSchedule(priceCents,milestones){const total=milestones.reduce((a,m)=>a+Number(m[1]),0);
 if(total!==100)throw new Error("VEFA: total des jalons != 100%");let allocated=0;
 const rows=milestones.map(([label,pct],i)=>{const amountCents=i<milestones.length-1?Math.round(priceCents*Number(pct)/100):priceCents-allocated;allocated+=amountCents;return{label,percent:Number(pct),amountCents};});
 return{priceCents,milestones:rows,companyParameters:true,notice:"Paramètres société; ne remplace pas notaire/expert-comptable/conseil juridique"};}
function paymentAllocation(schedule,paymentsCents){const paid=paymentsCents.reduce((a,x)=>a+x,0);let left=paid;
 const remaining=schedule.milestones.map(m=>{const covered=Math.min(m.amountCents,Math.max(left,0));left-=covered;return m.amountCents-covered;});
 return{paidCents:paid,remainingByMilestoneCents:remaining,outstandingCents:remaining.reduce((a,x)=>a+x,0),overpaidCents:Math.max(left,0)};}
function maskCin(v){const s=String(v||"").replace(/\s+/g,"");return s.length>=4?s.slice(0,2)+"***"+s.slice(-1):"***";}
function ocrMultipagePlan(pages,o={}){if(o.cancelled)return{status:"cancelled",draftCleared:true,writePerformed:false};
 if(!pages||!pages.length||pages.length>30)throw new Error("pages 1..30");
 const hashes=pages.map(p=>p.sha256),dup=[...new Set(hashes.filter(h=>hashes.indexOf(h)!==hashes.lastIndexOf(h)))];
 const errors=pages.map((p,i)=>p.error?i+1:null).filter(Boolean);
 const merged=pages.map((p,i)=>"--- Page "+(i+1)+"/"+pages.length+" ---\n"+(p.text||"")).join("\n");
 const ready=!errors.length&&!dup.length;
 return{status:ready?"ready_for_human_review":"blocked",pages:pages.length,duplicatePageHashes:dup,errorPages:errors,mergedText:merged,approvalAllowed:!!(ready&&o.approved),writePerformed:false,humanValidationRequired:true};}
function build(entries){const rows=(entries||[]).filter(e=>!["Annulé","Rejeté"].includes((e.record||{}).Statut));
 return{formulaires:CATALOG.length,oro:CATALOG.filter(f=>f.module==="oro_stocks").length,champs:CATALOG.reduce((a,f)=>a+f.fields.length,0),saisies:rows.length,mention:"Module ORO copié/adapté de DIAVIFIN : anti double-vente, VEFA 100 % centimes exacts, allocation paiements, CIN masquée, OCR multi-pages approbation/annulation, zéro écriture automatique, paramètres société sans remplacer notaire/expert-comptable/conseil juridique."};}
const api={CATALOG,lotTransition,vefaSchedule,paymentAllocation,maskCin,ocrMultipagePlan,build};if(typeof window!=="undefined")window.DIAVICIN_OROPORT=api;if(typeof module!=="undefined")module.exports=api;})();
