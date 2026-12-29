// DIAVICIN lot 109 — gabarits liste/fiche différenciés par entrée de navigation CDC (écart audit 10).
(function(){
const TEMPLATES={
"Accueil":{colonnes:["Indicateur","Valeur","Période","Tendance","Alerte"],actions:["Ouvrir","Exporter"],fiche:"Synthèse, alertes, tâches, échéances"},
"Référentiels":{colonnes:["Code","Libellé","Type","Statut","Version"],actions:["Créer","Modifier","Archiver","Exporter CSV"],fiche:"Identité, classification, validité, historique"},
"Gestion commerciale":{colonnes:["Référence","Prospect/client","Programme/lot","Étape","Montant TTC","Relance"],actions:["Créer","Qualifier","Réserver","Relancer (manuel)","Exporter CSV"],fiche:"Identité, besoin, budget, activités, consentements, documents"},
"Achats":{colonnes:["Référence","Fournisseur","Commande","Réception","Facture","TTC","Écart 3-way"],actions:["Créer","Comparer","Commander","Réceptionner","Exporter CSV"],fiche:"Besoin, offres, commande, réceptions, factures, paiements"},
"Opérations":{colonnes:["Référence","Programme/chantier","Responsable","Avancement","Échéance","Réserves"],actions:["Créer","Planifier","Constater","Clôturer","Exporter CSV"],fiche:"Planning, avancement, situations, réserves, qualité/HSE, documents"},
"Immobilier":{colonnes:["Référence","Programme","Bâtiment/étage","Lot/TF","Surface","Prix TTC","Disponibilité"],actions:["Créer","Réserver","Contrat","Appel de fonds","Livrer","Exporter CSV"],fiche:"Fiche programme 9 groupes ; lot : identité, surfaces, prix, statut, dossier"},
"Finance":{colonnes:["Référence","Tiers","Date pièce","Échéance","HT","TVA","TTC","Solde","Statut financier"],actions:["Créer","Soumettre","Approuver","Comptabiliser (plan)","Régler","Exporter CSV"],fiche:"Pièce financière 6 blocs : en-tête, lignes, échéance, règlement, comptabilité, audit"},
"Documents et workflows":{colonnes:["Référence","Document/demande","Type","Version","Empreinte","Étape","Approbateur"],actions:["Déposer","OCR revue humaine","Soumettre","Approuver","Rejeter avec motif"],fiche:"Métadonnées, versions, confidentialité, circuit, preuves"},
"Analyse":{colonnes:["KPI","Valeur","Période","Cible","Écart","Fraîcheur"],actions:["Ouvrir","Drill-down","Exporter"],fiche:"Définition KPI 21 champs, formule, sources, validation"},
"Administration":{colonnes:["Référence","Objet","Périmètre","Rôle","Statut","Dernier audit"],actions:["Créer","Modifier","Révoquer","Exporter journal"],fiche:"Périmètre tenant/société, droits RBAC+ABAC, audit, rétention"}};
const FICHE_PROGRAMME=["Identification","Localisation","Foncier/juridique","Structure","Unités","Économie","Planning","Commercial","Documents"];
const PIECE_FINANCIERE=["En-tête","Lignes","Échéance","Règlement","Comptabilité","Audit"];
function templateFor(module,structure){const c=structure&&structure.classify?structure.classify(module.id):null;
 const nav=c?c.nav:null;const t=nav?TEMPLATES[nav]:null;
 return{nav:nav,colonnes:t?t.colonnes:[],actions:t?t.actions:[],fiche:t?t.fiche:"nd"};}
function build(entries,modules,structure){const mods=modules||[];
 let mapped=0,forms=0;const navs=new Set();
 for(const m of mods){forms+=(m.forms||[]).length;const t=templateFor(m,structure);
  if(t.nav&&TEMPLATES[t.nav]){mapped++;navs.add(t.nav);}}
 return{gabarits:Object.keys(TEMPLATES).length,navCouvertes:navs.size,modules:mods.length,mapped:mapped,
  formulaires:forms,ficheProgramme:FICHE_PROGRAMME.length,pieceFinanciere:PIECE_FINANCIERE.length,auto:0,
  mention:"Gabarits liste/fiche différenciés par les 10 entrées de navigation CDC, fiche programme 9 groupes et pièce financière 6 blocs ; rendu serveur par rôle et préférences persistées restent à prouver, maturité TEST-LOCAL."};}
const api={TEMPLATES,FICHE_PROGRAMME,PIECE_FINANCIERE,templateFor,build};
if(typeof window!=="undefined")window.DIAVICIN_TEMPLATES=api;if(typeof module!=="undefined")module.exports=api;})();
