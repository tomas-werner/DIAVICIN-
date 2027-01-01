# DIAVICIN — travaux à effectuer avant chaque prochaine tâche

Règle Yassine (2026-12-29) : continuer automatiquement selon le cahier des charges
(4 PDF), lister les travaux avant chaque prochaine tâche, exécuter les lots, puis
push/déploiement après chaque modification, avec tests et bilan effectué/restant.
Validation dans le cadre déjà autorisé, sans redemander. Aucun secret, aucune donnée
réelle, production NO-GO tant que les portes P0 externes ne sont pas fermées.

## Checklist avant chaque lot

1. Relire l'état exhaustif par module et le journal des lots ; choisir le prochain
   restant du cahier des charges non bloqué par une porte externe.
2. Écrire le travail du lot : module concerné, calcul/vue, champs lus, cas limites,
   ce qui reste serveur ou à valider humainement.
3. Implémenter en local seulement, lecture seule sur les saisies, centimes exacts
   pour les montants, zéro écriture/envoi/posting automatique, règles paramétrées
   par la société quand le cahier des charges ne fixe pas de taux.
4. Ajouter le test du lot, brancher l'écran, lancer toute la suite de tests et un
   scan secrets ciblé.
5. Déployer sur Vercel après la modification (repli tant que le dépôt GitHub privé
   `DIAVICIN` n'est pas accessible), vérifier READY et SSO 302.
6. Mettre à jour `docs/LOTS.md` et `docs/ETAT-EXHAUSTIF-PAR-MODULE.md`, puis bilan
   effectué/restant avec le lien.

## Prochaines tâches listées avant exécution

### Lot 85 — Foncier : quotes-parts, servitudes, conditions suspensives
- Travaux avant : relire le restant foncier du cahier des charges ; définir les
  champs lus (titre foncier, quote-part %, servitude, condition suspensive,
  échéance, pièce titre) ; prévoir le contrôle du total des quotes-parts à 100 %
  par titre, les conditions en retard et les pièces manquantes, sans décision
  d'investissement automatique.
- Test : total quotes-parts, écart à 100 %, servitudes, conditions en retard,
  pièces manquantes, lignes annulées exclues.
- Reste après : GIS/carte, circuit décision investissement et pièces titres GED
  serveur, signature.

### Lot 86 — Projets : arborescence programme/bâtiment/étage/lot et clôture
- Travaux avant : relire le restant projets ; définir les champs lus (programme,
  bâtiment, étage, lot, statut, réserve) ; compter l'arborescence, signaler les
  lots orphelins sans programme et les bloqueurs de clôture (lignes ouvertes,
  réserves), sans clôturer automatiquement.
- Test : compteurs d'arborescence, orphelins, bloqueurs de clôture, lignes
  annulées exclues.
- Reste après : relations FK serveur, versions de plans, clôture contrôlée
  transactionnelle.

### Lot 87 — CRM : timeline d'activités, affectation et consentements
- Travaux avant : relire le restant CRM ; définir les champs lus (prospect/client,
  activité, responsable, échéance, consentement) ; compter activités, relances en
  retard, dossiers sans responsable et consentements manquants, sans envoi
  automatique.
- Test : activités, retards, sans responsable, consentements manquants, lignes
  annulées exclues.
- Reste après : affectation commerciale serveur, portail acquéreur réel,
  notifications après consentement.

### Lot 88 — Banque : import de relevés, doublons et lignes non rapprochées
- Travaux avant : relire le restant banque ; définir les champs lus (compte, date,
  libellé, débit, crédit, référence, statut de rapprochement) ; empreinte
  anti-doublon compte+date+montant+référence, totaux débit/crédit en centimes
  exacts, lignes non rapprochées, sans rapprochement automatique.
- Test : doublons détectés, totaux exacts, non rapprochées, lignes annulées
  exclues.
- Reste après : import fichier tracé serveur, validation de clôture du
  rapprochement, écarts/frais/rejets.

## Lots 89 à 92 listés avant exécution (2026-12-29, continuation automatique)

### Lot 89 — Finance : prévisionnel vs réalisé
- Travaux avant : relire le restant finance/BI du cahier des charges ; champs lus
  (période, poste/catégorie, sens entrée/sortie, prévisionnel, réalisé) ; totaux en
  centimes exacts, écart et taux de réalisation, écarts défavorables > 10 %
  signalés, aucun solde ni taux inventé.
- Test : totaux exacts, écart, taux, dépassements, lignes annulées/rejetées exclues.
- Reste après : versions de budget serveur, re-prévision glissante, validation DAF.

### Lot 90 — Comptabilité : auxiliaires et analytique
- Travaux avant : relire le restant comptabilité ; champs lus (tiers, compte
  auxiliaire, axe/centre analytique, débit, crédit) ; solde par tiers, axes
  couverts, lignes sans tiers ou sans axe, déséquilibre débit/crédit, zéro
  écriture automatique.
- Test : soldes tiers exacts, sans axe/tiers, déséquilibre, lignes annulées exclues.
- Reste après : plan comptable serveur, posting définitif, clôture contrôlée.

### Lot 91 — Fiscalité : déclarations préparées
- Travaux avant : relire le restant fiscalité ; champs lus (type de déclaration,
  période, échéance, statut de préparation, montant estimé, pièces) ; prêtes à
  valider, en retard non déposées, pièces manquantes, aucun dépôt automatique,
  aucun taux réglementaire inventé.
- Test : prêtes, retards, pièces manquantes, montant estimé exact, annulées exclues.
- Reste après : formats officiels de dépôt, signature, accusés serveur.

### Lot 92 — RH : dossier employé et organigramme
- Travaux avant : relire le restant RH ; champs lus (employé, poste, manager,
  contrat, pièces du dossier) ; effectif, managers distincts, sans manager,
  dossiers incomplets, contrats à échéance proche, aucune donnée personnelle
  inventée.
- Test : effectif, managers, sans manager, incomplets, annulées exclues.
- Reste après : dossier personnel GED serveur, signatures, organigramme visuel.

## File suivante après le lot 92 (à lister en détail avant chaque lot)
Paie bulletins préparés,
locatif relevés propriétaires, syndic votes AG, SAV planning/GMAO, documents
rétention, BI constructeur de rapports, administration ABAC, référentiels tarifs
versionnés, workflows moteur de seuils, portails demandes, SaaS facturation
préparée, immobilisations cessions, contrôle de gestion scénarios versionnés.
Chaque lot suit la checklist ci-dessus avant exécution.

## Portes externes inchangées (production NO-GO)
GitHub privé `DIAVICIN` à créer/sélectionner par Yassine ; Neon `DATABASE_URL`,
admin/session et Cloudinary en saisie sécurisée ; recette mobile par Yassine ;
données réelles importées par lui seulement après portes fermées.

## Lots 93 à 96 — copier-coller DIAVIFIN adapté (2026-12-29)
Source : éléments déjà existants DIAVIFIN, adaptés JS local DIAVICIN, aucune donnée confidentielle, aucun secret, patrimoine DIAVICIN inchangé, validation humaine, zéro écriture automatique.
### Lot 93 — Atelier formulaires utiles (backend/form_workbench.py)
- Travaux avant : copier catalogue 12 formulaires/champs/filtres/tris/actions en lot ; adapter query accent-insensible pagination bornée et bulkPlan séparation des tâches/critique non relu/motif requis, writePerformed false.
- Test : catalogue 12, recherche, filtres, tri, pagination, refus auto-approbation/critique/sans motif.
- Reste après : branchement serveur durable, affectation réelle.
### Lot 94 — Module ORO stock immobilier (backend/oro_stocks_module.py)
- Travaux avant : copier catalogue 20 formulaires (16 ORO + 4 overlay), transitions lot anti double-vente, échéancier VEFA 100 % centimes exacts, allocation paiements, CIN masquée, plan OCR multi-pages doublon/erreur bloquants approbation/annulation.
- Test : catalogue 20, double-vente refusée, VEFA total exact, allocation, CIN masquée, OCR bloqué/prêt/annulé.
- Reste après : tables/RLS serveur, portail réel, GED image.
### Lot 95 — Analyse financière ratios et indisponibles (backend/financial_analysis.py)
- Travaux avant : copier mentions indisponibles CAF/DSCR/ROIC/DELAIS avec raisons ; calculer ROE/ROA/marge nette seulement si champs saisis, sinon nd, aucun chiffre inventé.
- Test : ratios exacts, nd sans données, indisponibles 4.
- Reste après : états de synthèse serveur, comparables, valorisation.
### Lot 96 — Grille requêtes et pivot (backend/grid_query.py)
- Travaux avant : adapter opérateurs égal/contient/supérieur/inférieur/vide, filtres all/any accent-insensibles, pivot somme/compte centimes exacts, pagination bornée.
- Test : opérateurs, mode any, pivot exact, pagination.
- Reste après : grille serveur indexée, préférences persistées.

## Lots 97 à 100 — tous les formulaires DIAVIFIN 115 / 1 645 champs (2026-12-29)
Source unique vérifiée : DIAVIFIN `integrations/neutral/v5_rc022_forms/01_CONTRAT_FORMULAIRES.json`
(contrat de formulaires, aucune donnée métier, aucun secret). Copie adaptée DIAVICIN :
code, libellé, famille, formulaire SQL et, par champ, clé/libellé/SQL/type/not-null/
seed-missing/type de saisie/requis/lecture seule/ordre/affichage/historique/draft.
Écran DIAVICIN : recherche accent-insensible, sélection du formulaire, champs
essentiels/détail/expert, types adaptés, requis et lecture seule respectés,
brouillon local seulement après clic humain, effacement humain, zéro écriture
serveur/automatique. Relations et listes sans options dans le contrat : saisie de
référence/valeur sans option inventée. Reste après : FK/options serveur, droits par
rôle, CRUD durable Neon/RLS, workflows et preuves production (NO-GO).
### Lot 97 — Familles 01 à 05
- Travaux avant : extraire 35 formulaires / 458 champs, créer le moteur d'écran et
  le brouillon local validé humainement, brancher l'écran, test du lot.
### Lot 98 — Familles 06 à 10
- Travaux avant : extraire 19 formulaires / 292 champs (cumul 54 / 750), test du lot.
### Lot 99 — Familles 11 à 15
- Travaux avant : extraire 17 formulaires / 278 champs (cumul 71 / 1 028), test du lot.
### Lot 100 — Familles 16 à 20
- Travaux avant : extraire 44 formulaires / 617 champs (total 115 / 1 645),
  test d'exhaustivité codes uniques et champs, bilan effectué/restant.

## Lots 101 à 104 — copier-coller DIAVIFIN adapté, suite (2026-12-29)
Source : backend DIAVIFIN existant, adapté JS local DIAVICIN, aucune donnée
confidentielle, aucun secret, validation humaine, zéro écriture automatique.
### Lot 101 — Matching / lettrage proposé (backend/matching.py)
- Travaux avant : paires uniques montant exact opposé ou même référence,
  allocations partielles proposées, ambiguïtés signalées, aucun lettrage auto.
- Test : paire exacte, ambiguïté refusée, partiel, writePerformed false.
- Reste après : persistance serveur, périodes clôturées, commit contrôlé.
### Lot 102 — Closing / clôture contrôlée (backend/closing_operations.py)
- Travaux avant : checklist bloqueurs (brouillons, déséquilibres, pièces),
  empreinte d'aperçu déterministe, garde période précédente, annexe, aucune
  clôture automatique.
- Test : bloqueurs, aperçu stable, garde, writePerformed false.
- Reste après : verrou transactionnel serveur, signature, annexe officielle.
### Lot 103 — Import center (backend/import_center.py)
- Travaux avant : parse CSV, plan de validation (requis, doublons, montants
  centimes exacts), reçus vérifiés, commit en plan seulement après revue.
- Test : CSV valide/invalide, doublon bloquant, plan sans écriture.
- Reste après : import fichier tracé serveur, formats Sage/banque officiels.
### Lot 104 — Budget builder (backend/budget_builder.py)
- Travaux avant : distribution d'enveloppe par poids en centimes exacts
  (reliquat déterministe), allocation mensuelle, consolidation, brouillons
  en plan seulement.
- Test : distribution total exact, mensuel 12 périodes, consolidation.
- Reste après : scénarios serveur, approbation DAF, versions.

## Lots 105 à 108 — structure conventionnée du cahier des charges (2026-12-29)
Constat Yassine : la structure des éléments du cahier des charges n'était pas
reprise comme conventionnée (29 modules à plat). Travaux avant chaque lot :
relire SYNTHESE-PDF §1-6, écrire l'écart, corriger sans perdre module/formulaire,
test, déploiement Vercel READY/SSO, journal + état.
### Lot 105 — Référentiel structurel CDC
3 produits (Business / SaaS Administration / Portails externes), 3 couches
(socle CORE / domaine immobilier IMM / extensions), IMM-01→15, CORE-01→14,
navigation cible 10 entrées, correspondance des 29 modules actuels, échelle de
maturité, cycle minimal première version. Écran structure en tête.
### Lot 106 — Navigation regroupée 10 entrées CDC
Menu latéral regroupé par les 10 entrées conventionnées, produit/couche/codes
IMM-CORE affichés par module, recherche conservée.
### Lot 107 — Fiche commune 9 blocs + statuts document financier
9 blocs obligatoires tout objet métier, contrôle de complétude des saisies,
statuts Brouillon→Soumis→Approuvé→Comptabilisé→Partiellement réglé→Soldé,
Annulé/contrepassé, Clôturé, transitions autorisées seulement.
### Lot 108 — Fiche de spécification écran 13 rubriques + audit structurel
13 rubriques par écran générées pour les 173 formulaires, audit
docs/AUDIT-STRUCTURE-CDC.md écarts corrigés/restants, bilan.

## Lots 109 à 112 — structure CDC, lots locaux regroupés (2026-12-29)
Limite Vercel FREE 100 déploiements/jour atteinte au lot 108 : lots regroupés
en local, un seul déploiement quand la fenêtre FREE sera ouverte, aucun paiement.
Travaux avant chaque lot : relire AUDIT-STRUCTURE-CDC écarts 10-12 et SYNTHESE-PDF
§6, implémenter référentiel local lecture seule, test, suite complète, scan secrets,
journal + état, bilan effectué/restant. Production NO-GO inchangée.
### Lot 109 — Gabarits liste/fiche différenciés par entrée de navigation
Colonnes/actions par les 10 entrées CDC, fiche programme 9 groupes, pièce
financière 6 blocs. Reste : rendu serveur par rôle, préférences persistées.
### Lot 110 — Entités conceptuelles 13 domaines et relations structurantes
Référentiel entités + chaînes de relations, identifiant stable unique.
Reste : FK serveur Neon, contraintes prouvées tenant A/B.
### Lot 111 — Trois modèles SQL distingués (pilote 19 / normalisé 162 / ORO 15)
Compteurs, schémas, avertissement ne pas confondre, mapping restant.
Reste : migration physique prouvée, source de vérité unique à décider.
### Lot 112 — Séparation des 3 produits (périmètres et accès refusés)
Business / SaaS Administration / Portails : autorisé/refusé par ressource,
admin SaaS sans accès données tenants, portail limité à ses dossiers.
Reste : comptes, journaux et interfaces réellement distincts côté serveur.

## Lots 113 à 116 — éléments restants structure CDC, locaux regroupés (2026-12-29)
Limite Vercel FREE toujours supposée fermée : aucun déploiement tenté, lots
regroupés avec 108-112 pour un seul déploiement quand la fenêtre FREE ouvrira.
Travaux avant chaque lot : relire AUDIT-STRUCTURE-CDC restant structurel,
implémenter référentiel/moteur local lecture seule fail-closed, zéro écriture/
signature/approbation automatique, aucune donnée réelle ni secret, test du lot,
suite complète, scan secrets, journal + état, bilan effectué/restant. NO-GO.
### Lot 113 — RBAC + ABAC local (restant : RBAC+ABAC serveur)
Rôles admin/reviewer/editor/viewer × actions, attributs tenant/société/
propriétaire/statut verrouillé/seuil montant/séparation des tâches, refus par
défaut. Reste : enforcement serveur Neon/RLS prouvé tenant A/B.
### Lot 114 — Recette par fiche écran, signature en plan seulement
Checklist de recette par formulaire (173), critères, aucune signature inventée,
signé = 0 tant que Yassine n'a pas signé. Reste : recette mobile signée réelle.
### Lot 115 — Preuves PR/UAT/SEC/NFR et portes production
Familles de preuves, statut local vs externe bloquant, production_authorized
false tant qu'une porte P0 est ouverte. Reste : preuves serveur/UAT réelles.
### Lot 116 — Cartographie modèles SQL et source de vérité unique
Règle de décision pilote/normalisé/ORO, vagues de migration ordonnées, mapping
entités→modèle, aucun modèle déclaré migré sans preuve. Reste : migration
physique Neon prouvée + décision source de vérité par Yassine.

## Lots 117 à 120 — éléments restants métier, locaux regroupés (2026-12-29)
Limite Vercel FREE toujours supposée fermée : aucun déploiement tenté, lots
regroupés avec 108-116 pour un seul déploiement quand la fenêtre FREE ouvrira.
Travaux avant chaque lot : relire la file restante du cahier des charges,
implémenter calcul local lecture seule en centimes exacts, paramètres société
quand aucun taux/seuil réglementaire n'est fixé, zéro écriture/envoi/paiement/
décision automatique, aucune donnée réelle ni secret, test du lot, suite
complète, scan secrets, journal + état, bilan effectué/restant. NO-GO.
### Lot 117 — Paie : bulletins préparés à valider
Brut, primes, retenues et avances saisis, net préparé en centimes exacts,
bulletins incomplets/sans employé signalés. Reste : moteur paie réglementaire
validé, bulletins PDF, déclarations CNSS/AMO/IR serveur.
### Lot 118 — Locatif : relevés propriétaires préparés
Loyers encaissés, charges, honoraires paramétrés et net propriétaire en
centimes exacts, impayés séparés. Reste : mandat, régularisation, portail et
paiement propriétaire serveur.
### Lot 119 — Syndic : votes AG préparés
Présents/représentés, tantièmes votants, pour/contre/abstention, quorum et
majorité uniquement paramétrés par la société/règlement, aucun seuil légal
inventé, aucune décision automatique. Reste : convocation, PV signé, portail.
### Lot 120 — SAV : planning et GMAO préventive préparés
Interventions planifiées, échéances préventives, retards, conflits même
intervenant/même date, charge par intervenant. Reste : affectation serveur,
notifications, pièces et garanties contractuelles.

## Lots 121 à 124 — éléments restants métier, locaux regroupés (2026-12-29)
Limite Vercel FREE toujours supposée fermée : aucun déploiement tenté, lots
regroupés avec 108-120 pour un seul déploiement quand la fenêtre FREE ouvrira.
Travaux avant chaque lot : relire la file restante du cahier des charges
(documents rétention, BI constructeur de rapports, référentiels tarifs
versionnés, workflows moteur de seuils), implémenter calcul local lecture
seule en centimes exacts, paramètres société quand aucun taux/seuil
réglementaire n'est fixé, zéro écriture/envoi/suppression/décision
automatique, aucune donnée réelle ni secret, test du lot, suite complète,
scan secrets, journal + état, bilan effectué/restant. NO-GO.
### Lot 121 — Documents : rétention et archivage préparés
Documents par âge et date de fin de rétention saisie/paramétrée, échéances
de revue, sans durée légale inventée, aucune suppression automatique.
Reste : GED serveur Cloudinary, legal hold, destruction tracée signée.
### Lot 122 — BI : constructeur de rapports préparé
Définitions de rapports (source, dimensions, mesures, filtres) validées en
plan, mesures TTC centimes exacts par dimension depuis les saisies.
Reste : entrepôt BI serveur, planification/envoi, droits par rôle.
### Lot 123 — Référentiels : tarifs versionnés préparés
Versions de tarifs par article/prestation, prix en centimes exacts,
chevauchements de périodes et versions sans date signalés, aucune
application automatique aux documents existants.
Reste : référentiel serveur, approbation, historisation FK.
### Lot 124 — Workflows : moteur de seuils d'approbation préparé
Seuils de montant paramétrés par la société, niveaux d'approbation requis
proposés par saisie, séparation des tâches signalée, aucune approbation
automatique. Reste : enforcement serveur, délégations, journal signé.

## Lot 125 — Revue complète avant suite, corrections et préparation (2026-12-29)
Travaux listés avant exécution, à la demande de Yassine avant de passer aux
points suivants : relire structure CDC (3 produits, 3 couches, IMM/CORE,
navigation 10, fiche 9 blocs, statuts financiers, fiche écran 13 rubriques),
catalogue 29/173/35, formulaires DIAVIFIN 115/1 645, lots 0-124 ; lancer
suite complète, contrôle syntaxique de tous les JS/API/outils, références
scripts/DOM/globales, smoke navigateur simulé des 119 scripts et des vues,
fuzz des moteurs avec saisies vides/malformées, revue API/auth/workflow/
sauvegarde/CSV/pagination/accessibilité/schéma SQL/docs ; corriger uniquement
les bugs prouvés, ajouter un test de régression du lot, relancer suite
complète + scan secrets, mettre à jour journal/état/audit, bilan
effectué/restant. Aucun déploiement tenté : limite Vercel FREE supposée
fermée, lot regroupé avec 108-124 pour un seul déploiement dès fenêtre
ouverte. Aucune donnée réelle ni secret, production NO-GO.

### Points suivants préparés (travaux avant chaque tâche)
- Lot 126 Portails — demandes externes préparées : types de demande par
  produit Portail, dossier lié obligatoire, consentement, statut, échéance,
  pièces manquantes, aucune notification ni accès externe automatique.
  Reste serveur : comptes externes, OTP/MFA, cloisonnement dossier prouvé.
- Lot 127 SaaS — facturation préparée : plans/licences/tenants saisis,
  périodes, prorata en centimes exacts, taxes paramétrées, impayés,
  aucune facture ni prélèvement automatique. Reste serveur : provisioning,
  paiement, facturation légale, séparation admin éditeur/client prouvée.
- Lot 128 Immobilisations — cessions préparées : valeur nette comptable,
  prix de cession, plus/moins-value en centimes exacts, pièces et
  approbations manquantes, aucune écriture automatique. Reste serveur :
  plans fiscaux/comptables validés, posting, inventaire scanné.
- Lot 129 Contrôle de gestion — scénarios versionnés préparés : hypothèses,
  versions, écarts scénario/réel en centimes exacts, propriétaire et
  validation manquants, aucune décision automatique. Reste serveur :
  analytique multi-axes, versions figées, drill-down sources.
- Lot 130 Performance/accessibilité : mesurer le rendu des 105 vues et la
  chaîne render, cache d'entrées invalidé à l'écriture si prouvé nécessaire,
  recette clavier/zoom/mobile automatisée puis signée par Yassine.
- Déploiement unique lots 108-125 dès fenêtre Vercel FREE ouverte, puis
  vérifier READY/SSO ; aucun paiement. Portes P0 externes inchangées.

### Lots 126-130 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, puis modules/écrans/tests/docs par lot,
suite complète verte, aucun déploiement tenté (limite Vercel FREE supposée
fermée, aucun paiement), déploiement unique 108-130 dès fenêtre ouverte.
Points suivants à lister avant tâche : déploiement regroupé + READY/SSO,
serveur FK/RLS/162/RBAC-ABAC/produits distincts, portails externes réels,
SaaS provisioning/paiement, posting cessions, analytique scénarios,
recette signée, portes P0 externes, production NO-GO.
## Lots 131 à 134 — éléments restants métier, locaux regroupés (2026-12-29)
Limite Vercel FREE toujours supposée fermée : aucun déploiement tenté, lots regroupés avec 108-130 pour un seul déploiement dès fenêtre ouverte. Travaux avant chaque lot : relire restant module, calcul local lecture seule centimes exacts, paramètres société sans taux inventé, zéro écriture/envoi/publication/paiement automatique, test, suite complète, scan secrets, journal + état, bilan. NO-GO.
### Lot 131 — Direction : consolidation multi-sociétés préparée
Sociétés, lignes TTC validées/en attente par société, éliminations seulement saisies/paramétrées, sociétés sans responsable/période signalées. Reste : consolidation serveur, devises datées, drill-down sources, validation direction.
### Lot 132 — Stock immobilier : historique statuts et vitrine opt-in préparés
Transitions de statut saisies, lots sans historique, vitrine seulement si consentement/opt-in explicite, prix/surface manquants. Reste : verrou transactionnel serveur, publication réelle, historique append-only base.
### Lot 133 — Ventes/VEFA : remboursements et désistements préparés
Montant payé, retenues seulement paramétrées/saisies, net à rembourser centimes exacts, pièces/approbations manquantes, aucun paiement automatique. Reste : contrat/signature, séquestre, paiement et comptabilisation serveur.
### Lot 134 — Chantier : marchés, avenants et quantités préparés
Marché initial, avenants validés/en attente, quantités prévues/réalisées, écart montant centimes exacts, avenants sans approbation. Reste : versions plans/PV signés, photos Cloudinary, réception transactionnelle serveur.
### Lots 131-134 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, modules/écrans/tests/docs par lot, suite complète 133/133 verte, version 1.7.0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-134 dès fenêtre ouverte. Points suivants à lister avant tâche : déploiement regroupé + READY/SSO, serveur FK/RLS/162/RBAC-ABAC/produits distincts, consolidation/stock/VEFA/chantier serveur, recette signée, portes P0 externes, production NO-GO.
## Lots 135 à 138 — éléments restants métier, locaux regroupés (2026-12-29)
Limite Vercel FREE toujours supposée fermée : aucun déploiement tenté, lots regroupés avec 108-134 pour un seul déploiement dès fenêtre ouverte. Travaux avant chaque lot : relire restant module, calcul local lecture seule centimes exacts, paramètres société sans taux/seuil inventé, zéro écriture/envoi/paiement/déblocage/clôture automatique, test, suite complète, scan secrets, journal + état, bilan. NO-GO.
### Lot 135 — Achats : engagements, budget disponible et retenues de garantie préparés
Budget, engagé, facturé et retenues seulement saisis/paramétrés, disponible en centimes exacts, dépassements et engagements sans budget/responsable signalés. Reste : contrôle budget transactionnel serveur, engagements FK, libération retenues signée.
### Lot 136 — Stocks : lots/séries et valorisation CMP/FIFO préparée
Quantités et coûts unitaires saisis, méthode seulement paramétrée par la société, valeur en centimes exacts, lots/séries manquants et quantités négatives signalés. Reste : valorisation serveur historisée, inventaire scanné, verrous entrepôt.
### Lot 137 — Finance : limites de paiement et déblocage séquestre préparés
Montants, limites et conditions seulement saisis/paramétrés, dépassements et conditions/pièces manquantes signalés, aucun déblocage ni paiement automatique. Reste : séquestre bancaire serveur, signatures, posting et rapprochement prouvés.
### Lot 138 — Comptabilité : périodes et états de synthèse préparés
Périodes ouvertes/clôturées, écritures en attente/déséquilibres et pièces manquantes signalés, totaux débit/crédit centimes exacts, aucune clôture/réouverture automatique. Reste : verrou période transactionnel, états CGNC officiels, signature et archivage serveur.
### Lots 135-138 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, modules/écrans/tests/docs par lot, suite complète 137/137 verte, version 1.8.0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-138 dès fenêtre ouverte. Points suivants à lister avant tâche : déploiement regroupé + READY/SSO, serveur FK/RLS/162/RBAC-ABAC/produits distincts, achats/stocks/finance/comptabilité serveur, recette signée, portes P0 externes, production NO-GO.
## Lots 139-142 — KPI validés, formulaires et formules justificatives (travaux listés avant exécution)
Validation Yassine 2026-12-29 : tous les KPI suggérés sont validés. Seuils d'alerte/critiques restent paramétrés par la société, aucun seuil inventé.
### Lot 139 — Validation dictionnaire KPI 192
Passer 192/192 KPI au statut validé, compléter définition, formule, numérateur, dénominateur, unité, sens, fréquence, source/formulaires, propriétaire, validateur, fraîcheur, historique, drill-down et test ; versionner la validation, conserver seuils à paramétrer.
### Lot 140 — Formulaires KPI 192
Créer un formulaire par KPI (192) : période, société/dossier, périmètre, variables de la formule, cible/seuils paramétrés, source/preuve, responsable, validateur, commentaire ; brouillon local seulement après clic humain, aucun calcul ni validation automatique sans variables.
### Lot 141 — Moteur formules et tableaux justificatifs
Calculer taux/ratio/moyenne/écart/somme/compte selon formule validée, afficher substitution numérateur/dénominateur, résultat, unité, justification, source, fraîcheur et nd motivé si variable manquante ou dénominateur nul ; tableau filtrable par domaine/recherche avec formules visibles.
### Lot 142 — Historique, export et contrôle KPI
Historique local des mesures saisies, comparaison période précédente si disponible, export CSV dictionnaire/formules/mesures avec échappement anti-formules, contrôle complétude 192 formulaires/formules/justifications, aucune alerte ni décision automatique.
Checklist chaque lot : travaux listés, module/écran, test du lot, suite complète, scan secrets, journal + état, bilan effectué/restant. Lots locaux regroupés limite Vercel FREE, aucun déploiement tenté, production NO-GO.

### Lots 139-142 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, KPI 192/192 validés, 192 formulaires, formules et justifications dans les tableaux, historique/export CSV, suite complète 141/141 verte, version 1.9.0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-142 dès fenêtre ouverte. Points suivants à lister avant tâche : déploiement regroupé + READY/SSO, alimentation KPI serveur depuis sources, seuils société, snapshots/alertes/drill-down, serveur FK/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 143-146 — reprise CDC conventionnée + brainstorm conservé (travaux listés avant exécution, 2026-12-29)
Consigne Yassine : reprendre les éléments convenus au cahier des charges tout en gardant les éléments brainstormés et ajoutés ici. Aucun élément brainstormé supprimé ; audit d'écarts avant lots.
### Lot 143 — Matrice conformité CDC ↔ brainstorm
Lister éléments conventionnés (hiérarchie V4 > CDC KPI > recherche > historique, 3 produits/couches, IMM/CORE, navigation 10, cycles, fiche 9 blocs, statuts financiers, fiche écran 13, entités/SQL, KPI 192, sécurité/RLS, GED/OCR, roadmap/portes) et ajouts brainstormés ici (29 modules/173 formulaires/35 postes, ligne grisée, DIAVIFIN 115/1 645 copiés, ORO/atelier/matching/closing/import/budget, KPI validés + 192 formulaires/formules/justifications, vues préparées validation humaine) avec origine, maturité, preuve locale, écart restant ; aucun passage de maturité par déduction.
### Lot 144 — Roadmap L0-L8 et backlogs DIAV/BI traçables
Reprendre L0→L8, backlog DIAV 19 (13 P0/5 P1/1 P2) et BI 12 avec priorité, porte de sortie, lots DIAVICIN correspondants, preuve locale et restant serveur/recette ; ne pas déclarer fermé sans preuve.
### Lot 145 — Recette CDC complète préparée
Lister 10 scénarios immobiliers, 18 UAT KPI, 6 SEC, 12 NFR avec critères, preuves attendues, signé = 0, aucune signature ni preuve inventée, plan seulement.
### Lot 146 — Architecture/API/jobs/migration/ADR
Reprendre API versionnée/idempotence/ETag/OpenAPI, intégrations, jobs retry/dead-letter, observabilité, environnements, migration dry-run/rollback/réversibilité, ADR et décisions ouvertes CDC en conservant décisions brainstormées (DIAVICIN nouveau, immobilier premier, français, FREE, validation humaine, KPI validés) ; aucun connecteur ni secret activé.
Checklist chaque lot : travaux listés, module/écran, test du lot, suite complète, scan secrets, journal + état + audit, bilan effectué/restant. Lots locaux regroupés limite Vercel FREE, aucun déploiement tenté, production NO-GO.

### Lots 143-146 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, audit CDC↔brainstorm, matrice supprimés=0, roadmap/backlogs, recette 46 signés=0, architecture/ADR, suite complète 145/145 verte, version 2.0.0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-146 dès fenêtre ouverte. Points suivants à lister avant tâche : déploiement regroupé + READY/SSO, décisions ADR ouvertes, serveur FK/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 147-150 — contrats CDC détaillés + brainstorm conservé (travaux listés avant exécution, 2026-12-29)
Consigne : continuer le CDC conventionné en gardant intégralement le brainstorm/ajouts. Lots locaux regroupés, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), aucun secret/donnée réelle, validation humaine, zéro activation automatique, production NO-GO.
### Lot 147 — Contrats API/OpenAPI préparés
Détailler groupes d'endpoints Business/SaaS/Portails, version, permissions RBAC+ABAC, pagination/filtres/tri bornés, erreurs non bavardes, Idempotency-Key sur paiement/import/réservation/posting, ETag/concurrence optimiste, exemples sans donnée réelle ; endpoints activés = 0. Reste : implémentation serveur Neon, OpenAPI généré/testé, auth réelle.
### Lot 148 — Jobs, observabilité et alertes préparés
Détailler files OCR/import/documents/notifications/reporting/sync, statuts, retry borné paramétré, dead-letter, idempotence, correlation_id sans secret, métriques et alertes ; seuils paramétrés société, workers activés = 0, aucun envoi automatique. Reste : worker permanent, supervision réelle, astreinte.
### Lot 149 — Migration dry-run, réconciliation et réversibilité préparées
Détailler vagues, audit/mapping/rejets, sauvegarde+restauration isolée préalable, dry-run comptages/sommes/relations/pièces/empreintes, gel/rollback, acceptation signée, export réversible ; migrés prouvés = 0, aucune migration lancée. Reste : décision source de vérité, Neon, preuves tenant A/B.
### Lot 150 — Dossiers de décision ADR ouvertes préparés
Pour ADR-005→009 : question, options, critères, preuves à collecter, impacts CDC/brainstorm, décideur, statut ouvert ; conserver ADR-001→004 décidées brainstorm/Yassine, aucune décision inventée/fermée. Reste : arbitrages Yassine/expert/client pilote et preuves.
Checklist chaque lot : travaux listés, module/écran, test du lot, suite complète, scan secrets, journal + état + audit, bilan effectué/restant.

### Lots 147-150 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, contrats API/jobs/migration/ADR détaillés en écrans testés, brainstorm conservé, suite complète 149/149 verte, version 2.1.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-150 dès fenêtre ouverte. Points suivants à lister avant tâche : déploiement regroupé + READY/SSO, arbitrages ADR, serveur API/worker/Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 151-154 — cycles, règles, exploitation et risques CDC + brainstorm conservé (travaux listés avant exécution, 2026-12-29)
Consigne : continuer le CDC conventionné en gardant intégralement le brainstorm/ajouts. Lots locaux regroupés, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), aucun secret/donnée réelle, validation humaine, zéro transition/activation/décision automatique, production NO-GO.
### Lot 151 — Cycles métier bout en bout CDC préparés
Détailler foncier 7 étapes, programme/construction 8, commercialisation/VEFA 11, locatif, syndic et processus transversaux avec entrée, sortie, responsable, document/preuve et porte bloquante ; conserver formulaires 173 + DIAVIFIN 115 et vues brainstormées comme supports locaux, transitions serveur prouvées = 0. Reste : FK, verrous transactionnels, signatures et preuves bout en bout signées.
### Lot 152 — Règles d'intégrité, sécurité SaaS, GED/OCR et calcul KPI préparées
Détailler contraintes données, isolation tenant, RBAC+ABAC, audit, secrets, GED/OCR validation humaine/CIN masquée, 10 règles calcul KPI validées ; contrôles locaux seulement, preuves serveur = 0, aucun secret activé. Reste : enforcement Neon/RLS, antivirus, OCR image, tests sécurité réels.
### Lot 153 — Environnements, release, continuité et support préparés
Détailler local/pré-production/production NO-GO, promotion regroupée après fenêtre FREE, sauvegarde/restauration, incident/rollback, support/formation/recette ; déploiements et restaurations prouvés ici = 0. Reste : GitHub privé, environnements distincts, sauvegarde base restaurée, astreinte et formation signée.
### Lot 154 — Registre risques, contradictions et décisions CDC préparé
Lister risques/contradictions des sources avec impact, mitigation, propriétaire, preuve attendue et lien ADR ; conserver décisions brainstorm/Yassine, risques fermés et contradictions tranchées ici = 0. Reste : arbitrages et preuves externes.
Checklist chaque lot : travaux listés, module/écran, test du lot, suite complète, scan secrets, journal + état + audit, bilan effectué/restant.

### Lots 151-154 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, cycles/règles/exploitation/risques CDC détaillés en écrans testés, brainstorm conservé, suite complète 153/153 verte, version 2.2.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-154 dès fenêtre ouverte. Points suivants à lister avant tâche : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur FK/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.


## Lots 155-158 — référentiels d'usage CDC + brainstorm conservé (travaux listés avant exécution, 2026-12-29)
Consigne : continuer CDC conventionné, garder brainstorm/ajouts, lots locaux limite Vercel FREE, aucun déploiement tenté/paiement, aucun secret/donnée réelle, validation humaine, zéro activation/décision automatique, production NO-GO.
### Lot 155 — Glossaire métier FR et terminologie préparés
Définir termes CDC/immobilier/finance/KPI, synonymes interdits/à éviter, source et propriétaire ; aucune définition réglementaire inventée. Reste : validation métier datée, EN/AR.
### Lot 156 — Cycle de vie des données et droits préparés
Classification, finalité, rétention paramétrée, accès/export/correction/suppression tracée en plan, gels ; aucune suppression/export automatique. Reste : CNDP serveur, legal hold, preuves.
### Lot 157 — Formation et prise en main par poste préparées
Parcours par familles de postes, prérequis, exercices sans données réelles, évaluation signée=0 ; aucune certification inventée. Reste : formation réelle signée.
### Lot 158 — Support, incidents et demandes de changement préparés
Niveaux, triage, escalade, communication, changement avec impact/rollback ; SLA paramétrés société, aucun ticket/envoi automatique. Reste : outil support, astreinte, preuves.
Checklist chaque lot : travaux listés, module/écran, test, suite complète, scan secrets, journal + état + audit, bilan.

### Lots 155-158 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, glossaire/cycle données/formation/support détaillés en écrans testés, brainstorm conservé, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-158 dès fenêtre ouverte. Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur FK/RLS/162/RBAC-ABAC/produits distincts, recette/formation signées, portes P0 externes, production NO-GO.

## Lots 159-162 — conventions, paramètres, échanges et langues CDC + brainstorm conservé (travaux listés avant exécution, 2026-12-29)
Consigne : continuer CDC conventionné, garder brainstorm/ajouts, lots locaux limite Vercel FREE, aucun déploiement tenté/paiement, aucun secret/donnée réelle, validation humaine, zéro activation/décision automatique, production NO-GO.
### Lot 159 — Conventions de nommage et codes préparées
Codes produits/couches/modules/formulaires/entités/API/jobs/fichiers, unicité et stabilité, alias interdits sans mapping ; aucun renommage automatique. Reste : registre serveur et migration des références.
### Lot 160 — Paramètres société et versionnage préparés
Paramètres métier/finance/KPI/workflows par société, valeurs seulement saisies/validées, historique et effet daté ; aucun taux/seuil inventé ni application rétroactive automatique. Reste : persistance tenant, approbation et audit serveur.
### Lot 161 — Contrats d'échange import/export préparés
Formats CSV/JSON/PDF, schémas/version/encodage/empreinte/contrôles/rejets, anti-formules tableur ; aucun import/export/envoi automatique. Reste : fichiers tracés serveur, antivirus et signatures.
### Lot 162 — Langues FR/EN/AR et accessibilité préparées
Français actuel, dictionnaire EN/AR/RTL à valider, nombres/dates/devises, clavier/zoom/lecteur d'écran ; traductions activées/signées ici = 0. Reste : traduction métier validée et recette signée.
Checklist chaque lot : travaux listés, module/écran, test, suite complète, scan secrets, journal + état + audit, bilan.

### Lots 159-162 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, conventions/paramètres/échanges/langues-accessibilité détaillés en écrans testés, brainstorm conservé, suite complète 161/161 verte, version 2.4.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), déploiement unique 108-162 dès fenêtre ouverte. Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur FK/RLS/162/RBAC-ABAC/produits distincts, recette/traductions signées, portes P0 externes, production NO-GO.

## Lots 163-166 — audit, notifications, documents/signatures et portes release CDC + brainstorm conservé (travaux listés avant exécution, 2026-12-29)
Consigne : continuer CDC conventionné, garder brainstorm/ajouts, lots locaux limite Vercel FREE, aucun déploiement tenté/paiement, aucun secret/donnée réelle, validation humaine, zéro activation/envoi/signature/décision automatique, production NO-GO.
### Lot 163 — Audit et traçabilité préparés
Journaux métier/sécurité/intégrations/export, avant-après masqués, correlation_id, append-only serveur à prouver ; aucun secret journalisé. Reste : persistance Neon, rétention et preuves SEC.
### Lot 164 — Notifications et consentements préparés
Canaux/modèles/relances/preuves selon consentement daté et paramètres société ; aucun envoi automatique. Reste : fournisseurs, modèles validés, historique serveur.
### Lot 165 — Documents et signatures préparés
Versions/pièces/vérification, empreintes, CIN masquée, signataire/rôle/horodatage ; aucune signature automatique. Reste : GED Cloudinary, prestataire/arbitrage, preuves légales.
### Lot 166 — Déploiement regroupé et portes release préparés
Fenêtre FREE unique lots 108-166, READY/SSO, recette signée=0 ici, portes P0 et NO-GO explicites. Reste : fenêtre, recette Yassine, portes externes.
Checklist chaque lot : travaux listés, écran, test, suite complète, scan secrets, journal + état + audit, bilan.

### Lots 163-166 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, audit/notifications/documents-signatures/portes release détaillés en écrans testés, brainstorm conservé, suite complète 165/165 verte, version 2.5.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-166 dès fenêtre ouverte. Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 167 à 170 listés avant exécution (2026-12-29, continuation)
Checklist appliquée : CDC conventionné + brainstorm conservés, local seulement limite Vercel FREE (aucun déploiement tenté, aucun paiement), zéro activation/envoi/signature/décision automatique, tests + scan secrets, bilan effectué/restant, production NO-GO.
### Lot 167 — Sécurité sessions/appareils fail-closed
- Travaux avant : évaluer session (âge, inactivité, MFA, appareil approuvé/expiré, rôle) ; refus par défaut si preuve manquante ; aucun secret lu/journalisé.
- Test : session conforme, expirée, sans MFA admin, appareil expiré, champs manquants.
- Reste après : enforcement serveur, enrôlement MFA téléphone, révocation appareils.
### Lot 168 — Sauvegarde/restauration : drill préparé
- Travaux avant : contrôler manifeste (fichiers, empreintes présentes, horodatage, périmètre tenant) et complétude du plan de restauration isolée ; aucune restauration automatique.
- Test : manifeste complet/incomplet, empreinte absente, tenant manquant, score.
- Reste après : dump Neon réel, restauration isolée prouvée RPO/RTO.
### Lot 169 — Contrats API : validation requête
- Travaux avant : valider tenant, Idempotency-Key écritures, pagination bornée, ETag concurrence ; erreurs non bavardes ; aucun endpoint activé.
- Test : requête conforme, tenant absent, idempotence absente, page hors bornes.
- Reste après : API/OpenAPI serveur authentifiée, rate-limit, preuves.
### Lot 170 — Recette mobile/accessibilité : grille signable
- Travaux avant : critères mobile/clavier/zoom/contraste/rôles/KPI/OCR, statut à cocher par Yassine ; signé=0 ici, aucune signature inventée.
- Test : critères complets, signés 0, score de préparation sans signature.
- Reste après : recette réelle téléphone signée par Yassine.

## Lots 171 à 174 listés avant exécution (2026-12-29, continuation)
Checklist : CDC conventionné + brainstorm conservés, local seulement limite Vercel FREE, aucun déploiement/paiement, zéro activation/envoi/signature/décision automatique, tests + scan secrets, bilan effectué/restant, production NO-GO.
### Lot 171 — API rate-limit et anti-abus préparés
- Travaux avant : quotas par tenant/utilisateur/IP, fenêtre, rafale, réponse 429 Retry-After, journal sans secret ; aucun endpoint activé.
- Test : sous quota, rafale, quota dépassé, identité manquante fail-closed.
- Reste après : enforcement serveur, métriques et alertes réelles.
### Lot 172 — Preuve RLS tenant A/B préparée
- Travaux avant : matrice lectures/écritures A/B, contexte tenant, refus sans contexte, FK composites ; aucune base touchée.
- Test : isolation conforme, fuite détectée, contexte absent, écriture croisée refusée.
- Reste après : Neon, migrations, RLS FORCE et preuves tenant A/B réelles.
### Lot 173 — OCR image multi-pages revue humaine préparée
- Travaux avant : ordre pages, doublon SHA-256, erreur page, confiance champs critiques, CIN masquée, approuver/annuler ; zéro écriture automatique.
- Test : dossier prêt, doublon, page en erreur, confiance basse, annulation.
- Reste après : Cloudinary/GED, OCR image réel, antivirus et recette téléphone.
### Lot 174 — Snapshots KPI et cycle d'alerte préparés
- Travaux avant : période/tenant/société, formule/justification, seuil société, fraîcheur, acquittement humain ; aucune alerte automatique.
- Test : snapshot complet, seuil absent, donnée périmée, dépassement proposé seulement.
- Reste après : mesures Neon FK, seuils validés société, alertes serveur et UAT KPI.

### Lots 171-174 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, rate-limit/RLS A-B/OCR multi-pages/KPI snapshots détaillés en écrans testés, brainstorm conservé, suite complète 173/173 verte, version 2.7.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-174 dès fenêtre ouverte. Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 175 à 178 listés avant exécution (2026-12-29, continuation)
Checklist : CDC conventionné + brainstorm conservés, local seulement limite Vercel FREE, aucun déploiement/paiement, zéro écriture/envoi/décision automatique, aucun secret/donnée réelle, tests + scan secrets, bilan effectué/restant, production NO-GO.
### Lot 175 — Concurrence optimiste et verrous métier préparés
- Travaux avant : version/ETag attendue, statut verrouillé, ressource déjà réservée, conflit 409 proposé ; aucun verrou serveur posé ici.
- Test : version conforme, version périmée, statut verrouillé, ressource occupée.
- Reste après : transactions Neon, index anti double-vente, preuves concurrence réelle.
### Lot 176 — Idempotence des écritures critiques préparée
- Travaux avant : clé + empreinte payload, rejeu identique, conflit même clé/payload différent, expiration paramétrée ; aucune écriture ici.
- Test : nouveau, rejeu, conflit, clé/empreinte manquante.
- Reste après : table idempotence tenant, rétention et preuves API serveur.
### Lot 177 — Outbox transactionnel et jobs durables préparés
- Travaux avant : événement lié à la transaction, statut, tentatives bornées, dead-letter, corrélation sans secret ; aucun envoi/worker ici.
- Test : prêt, retry borné, dead-letter, événement incomplet.
- Reste après : worker permanent, fournisseurs, supervision et alertes réelles.
### Lot 178 — Provisioning tenant et séparation des produits préparés
- Travaux avant : tenant/société/admin client, plan, produits Business/SaaS/Portails distincts, admin SaaS sans données métier ; aucun compte créé ici.
- Test : dossier complet, admin manquant, accès SaaS métier refusé, portail non cloisonné.
- Reste après : comptes/journaux/interfaces distincts, Neon/RLS, recette signée.

### Lots 175-178 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, concurrence/idempotence/outbox/provisioning détaillés en écrans testés, brainstorm conservé, suite complète 177/177 verte, version 2.8.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-178 dès fenêtre ouverte. Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 179 à 182 listés avant exécution (2026-12-29, continuation)
Checklist : CDC conventionné + brainstorm conservés, local seulement limite Vercel FREE, aucun déploiement/paiement, zéro activation/envoi/indexation/export/suppression automatique, aucun secret/donnée réelle, tests + scan secrets, bilan effectué/restant, production NO-GO.
### Lot 179 — Feature flags et déploiement progressif tenant préparés
- Travaux avant : clé, tenant, pourcentage borné, approbation, expiration et kill-switch ; aucun flag activé ici.
- Test : dossier complet, pourcentage hors bornes, approbation/expiration manquante.
- Reste après : enforcement serveur, audit des activations et rollback réel.
### Lot 180 — Webhooks sortants signés et anti-replay préparés
- Travaux avant : HTTPS, événement, signature, horodatage/fenêtre anti-replay, référence de secret seulement ; aucun envoi ni secret en clair.
- Test : dossier complet, HTTP refusé, signature/fenêtre manquante, secret brut refusé.
- Reste après : fournisseurs, clés en saisie sécurisée, livraison/retry serveur prouvés.
### Lot 181 — Indexation recherche tenant préparée
- Travaux avant : périmètre tenant, champs autorisés, masquage données sensibles, rétention paramétrée, reconstruction approuvée ; aucun document indexé ici.
- Test : dossier complet, tenant/champs manquants, masquage absent.
- Reste après : moteur serveur, isolation tenant prouvée, pertinence et recette.
### Lot 182 — Portabilité/export et suppression tenant préparés
- Travaux avant : demandeur/rôle, périmètre, format, approbation, gel juridique ; aucun export ni suppression ici.
- Test : export complet, suppression sous gel refusée, approbation/périmètre manquants.
- Reste après : extraction Neon/GED tracée, délais validés, preuves CNDP/UAT.

### Lots 179-182 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, feature flags/webhooks/indexation/portabilité détaillés en écrans testés, brainstorm conservé, suite complète 181/181 verte, version 2.9.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-182 dès fenêtre ouverte. Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 183 à 186 listés avant exécution (2026-12-29, continuation)
Checklist : CDC conventionné + brainstorm conservés, local seulement limite Vercel FREE, aucun déploiement/paiement, zéro activation/envoi/scan/suppression automatique, aucun secret/donnée réelle, tests + scan secrets, bilan effectué/restant, production NO-GO.
### Lot 183 — Chiffrement et rotation des clés préparés
- Travaux avant : transit HTTPS, repos, référence de clé seulement, rotation/ancienneté paramétrées, révocation ; aucun secret en clair ni clé activée ici.
- Test : dossier complet, HTTP refusé, clé brute refusée, rotation en retard signalée.
- Reste après : KMS/env chiffrées serveur, rotation prouvée, preuves SEC.
### Lot 184 — Antivirus et quarantaine fichiers GED préparés
- Travaux avant : empreinte SHA-256, type/taille bornés, statut scan, quarantaine si suspect/inconnu ; aucun fichier scanné ni supprimé ici.
- Test : propre prêt, suspect quarantaine, empreinte/type invalides.
- Reste après : moteur antivirus serveur, Cloudinary, revue humaine des quarantaines.
### Lot 185 — Quotas FREE et garde anti-dépassement préparés
- Travaux avant : compteurs déploiements/base/stockage/bande passante, seuils paramétrés, coût cible 0 MAD, arrêt avant dépassement ; aucun achat automatique.
- Test : sous seuil, proche seuil, dépassement bloqué, compteur manquant.
- Reste après : compteurs fournisseurs réels, alertes, décision Yassine si plafond atteint.
### Lot 186 — Reprise incident tabletop préparée
- Travaux avant : scénario, rôles, RPO/RTO paramétrés société, sauvegarde/restauration isolée, communication ; aucun exercice réel ni restauration ici.
- Test : dossier complet, RPO/RTO manquants, restauration non isolée refusée.
- Reste après : exercice réel chronométré, preuves RPO/RTO, recette signée.

### Lots 183-186 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, chiffrement/quarantaine/quotas FREE/reprise incident détaillés en écrans testés, brainstorm conservé, suite complète 185/185 verte, version 3.0.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-186 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 187 à 190 listés avant exécution (2026-12-29, continuation)
Checklist : CDC conventionné + brainstorm conservés, local seulement limite Vercel FREE, aucun déploiement/paiement, zéro activation/installation/test de charge/signature automatique, aucun secret/donnée réelle, tests + scan secrets, bilan effectué/restant, production NO-GO.
### Lot 187 — Dépendances, SBOM et licences préparés
- Travaux avant : inventaire nom/version/source/licence, vulnérabilité connue, remplacement approuvé ; aucune installation ni mise à jour ici.
- Test : dossier complet, licence manquante, vulnérabilité critique bloquante, source non HTTPS refusée.
- Reste après : SBOM généré en CI, audit fournisseurs réel, preuves SEC.
### Lot 188 — Budgets de performance et charge préparés
- Travaux avant : budgets p95/poids/requêtes paramétrés société, scénario borné, environnement isolé ; aucun test de charge ici ni sur production.
- Test : dossier complet, budget manquant, cible production refusée, dépassement signalé.
- Reste après : mesures réelles isolées, optimisation prouvée, recette NFR signée.
### Lot 189 — Journal des décisions et approbations préparé
- Travaux avant : décision, options, décideur, preuves, date d'effet, réversibilité ; aucune décision ni signature ici.
- Test : dossier complet, décideur/preuve manquants, effet rétroactif refusé.
- Reste après : arbitrages ADR/risques réels signés par Yassine/expert/client pilote.
### Lot 190 — Plan pilote MVP et critères go/no-go préparés
- Travaux avant : périmètre borné, utilisateurs, données synthétiques seulement, critères mesurables, sortie/rollback ; aucun pilote lancé ici.
- Test : dossier complet, données réelles refusées, critère/rollback manquants.
- Reste après : client pilote, recette UAT signée, portes P0 fermées avant données réelles.

### Lots 187-190 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, SBOM/performance/décisions/pilote MVP détaillés en écrans testés, brainstorm conservé, suite complète 189/189 verte, version 3.1.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-190 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 191 à 194 listés avant exécution (2026-12-29, continuation)
Checklist : CDC conventionné + brainstorm conservés, local seulement limite Vercel FREE, aucun déploiement/paiement, zéro activation/envoi/synchronisation automatique, aucun secret/donnée réelle, tests + scan secrets, bilan effectué/restant, production NO-GO.
### Lot 191 — Design system et accessibilité préparés
- Travaux avant : tokens, composants, états, focus/contraste/clavier/zoom, RTL ; aucune refonte ni signature ici.
- Test : dossier complet, contraste/focus manquants, cible tactile insuffisante.
- Reste après : recette visuelle/mobile signée, composants serveur.
### Lot 192 — Mode hors ligne et synchronisation préparés
- Travaux avant : file locale bornée, conflit/version, reprise, expiration ; aucune synchronisation ici.
- Test : dossier complet, conflit non résolu, file illimitée refusée.
- Reste après : PWA/API/idempotence serveur prouvées.
### Lot 193 — Fichiers bancaires et intégrations préparés
- Travaux avant : formats, empreinte, doublons, rapprochement proposé ; aucun envoi bancaire ici.
- Test : dossier complet, doublon, format/compte manquants.
- Reste après : banques/fournisseurs, clés sécurisées, preuves.
### Lot 194 — Gouvernance OCR/IA préparée
- Travaux avant : modèle/version, confiance, revue humaine, biais/qualité, CIN masquée ; aucune décision automatique.
- Test : dossier complet, confiance basse, revue absente, donnée sensible non masquée.
- Reste après : corpus anonymisé, benchmark, validation terrain.

### Lots 191-194 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, design system/hors ligne/fichiers bancaires/gouvernance OCR-IA détaillés en écrans testés, brainstorm conservé, suite complète 193/193 verte, version 3.2.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-194 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

### Lot 195 — Numérotation des pièces et séquences tenant préparées
- Travaux avant : préfixe, période, compteur, sans trou après validation, annulation tracée ; aucune séquence serveur ici.
- Test : dossier complet, doublon, trou, réutilisation après annulation refusée.
- Reste après : séquences transactionnelles Neon par tenant/société/type.
### Lot 196 — Calendrier ouvrable paramétré société préparé
- Travaux avant : jours ouvrés, fériés saisis/validés société, échéances, aucun calendrier réglementaire inventé.
- Test : dossier complet, férié non validé, échéance jour non ouvrable signalée.
- Reste après : calendrier tenant versionné serveur et alertes.
### Lot 197 — Gabarits impression/PDF versionnés préparés
- Travaux avant : modèle, version, variables liste blanche, aperçu, validation humaine ; aucun PDF officiel émis ici.
- Test : dossier complet, variable inconnue, modèle non validé, donnée sensible non masquée.
- Reste après : moteur PDF serveur, signatures, archivage.
### Lot 198 — Archivage probant et chaîne de conservation préparés
- Travaux avant : empreinte, horodatage, conservation, accès, destruction approuvée ; aucun archivage légal ici.
- Test : dossier complet, empreinte absente, destruction sous gel refusée, accès non tracé.
- Reste après : GED Cloudinary, horodatage/preuves, CNDP, recette.

### Lots 195-198 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, séquences/calendrier/gabarits PDF/archivage probant détaillés en écrans testés, brainstorm conservé, suite complète 197/197 verte, version 3.3.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 SSO 302 vérifié, déploiement unique 108-198 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

### Lot 199 — Devises, taux et arrondis société préparés
- Travaux avant : devise de tenue, devise document, taux saisi/source/date, arrondi centimes, aucun taux inventé ni conversion automatique.
- Test : dossier complet, taux absent, source absente, arrondi non paramétré.
- Reste après : taux serveur historisés approuvés et écarts de change comptables.
### Lot 200 — Pièces jointes et contrôles de dépôt préparés
- Travaux avant : type/taille/empreinte, tenant/dossier, consentement, revue humaine ; aucun dépôt ni suppression automatique.
- Test : dossier complet, type refusé, taille dépassée, empreinte absente.
- Reste après : Cloudinary, antivirus serveur, GED et CNDP.
### Lot 201 — Délégations temporaires d'approbation préparées
- Travaux avant : délégant/délégué, périmètre, dates, plafond paramétré, révocation, séparation des tâches ; aucune approbation automatique.
- Test : dossier complet, expirée, auto-délégation, plafond dépassé.
- Reste après : enforcement RBAC+ABAC serveur et journal signé.
### Lot 202 — Clôture d'exercice et report préparés
- Travaux avant : période, contrôles, écritures préparées équilibrées, approbations, verrouillage proposé ; aucune clôture ni écriture automatique.
- Test : dossier complet, déséquilibre, contrôle ouvert, approbation absente.
- Reste après : posting définitif, verrou période Neon, états officiels et archivage.

### Lots 199-202 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, devises/taux/arrondis, pièces jointes, délégations temporaires et clôture d'exercice/report détaillés en écrans testés, brainstorm conservé, suite complète 201/201 verte, version 3.4.0, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107 protégé SSO vérifié, déploiement unique 108-202 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

### Lot 203 — Cautions et garanties préparées
- Travaux avant : bénéficiaire/montant en centimes/échéance, pièce et approbation distincte, mainlevée proposée seulement ; aucune émission, appel ou mainlevée automatique.
- Test : dossier complet, échéance absente, montant nul, auto-approbation.
- Reste après : banque/signatures, comptabilisation hors bilan et suivi serveur.
### Lot 204 — Sinistres assurances préparés
- Travaux avant : police/événement/pièces, franchise seulement paramétrée, indemnisation suivie en centimes, revue humaine ; aucune déclaration ni règlement automatique.
- Test : dossier complet, police absente, pièce manquante, franchise non paramétrée.
- Reste après : assureur/courtier, expertise, GED et comptabilisation serveur.
### Lot 205 — Contrats récurrents et renouvellements préparés
- Travaux avant : fournisseur/période/préavis saisis, indexation seulement paramétrée, approbation distincte ; aucun renouvellement, résiliation ou paiement automatique.
- Test : dossier complet, préavis absent, indexation non paramétrée, auto-approbation.
- Reste après : signatures, notifications, facturation et enforcement serveur.
### Lot 206 — Inventaire physique des immobilisations préparé
- Travaux avant : code/localisation/responsable, écart constaté et motif, validation distincte ; aucune sortie, cession ou écriture automatique.
- Test : dossier complet, code absent, écart sans motif, auto-validation.
- Reste après : scan terrain, photos GED, posting et verrous serveur.

### Lots 203-206 effectués en local regroupé (2026-12-29)
Travaux listés ci-dessus avant exécution, cautions/garanties, sinistres assurances, contrats récurrents/renouvellements et inventaire physique des immobilisations détaillés en écrans testés, CDC + brainstorm conservés, suite complète 205/205 verte, version 3.5.0, IDs DOM 446 sans doublon, scripts 197 sans doublon/manquant, scan secrets ciblé 0, aucun déploiement tenté (limite Vercel FREE supposée fermée, aucun paiement), alias production lot 107, déploiement unique 108-206 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 207-210 listés avant exécution (2026-12-29, continuation automatique production, push GitHub après chaque lot)

### Lot 207 — Provisions · risques et charges préparés
- Travaux avant : risque/dossier/origine, montant en centimes et hypothèses saisies, revue datée, approbation distincte ; aucune dotation, reprise ou écriture automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : avis expert/juridique, posting définitif, suivi serveur et pièces GED.

### Lot 208 — Notes de frais · avances personnel préparés
- Travaux avant : collaborateur/motif/période, justificatifs et montants en centimes, avance saisie, manager distinct ; aucun remboursement ou paiement automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : OCR reçus GED, paie/banque, contrôles plafonds société et posting serveur.

### Lot 209 — Réceptions travaux · provisoire et définitive préparés
- Travaux avant : marché/date/participants, réserves et responsables, retenue saisie en centimes, signataires distincts ; aucune réception, levée ou libération automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : PV/photos GED, signatures, garanties bancaires et verrous serveur.

### Lot 210 — Consultations entreprises · appels d'offres préparés
- Travaux avant : objet/lots/échéance, offres et prix en centimes, critères paramétrés société, approbateur distinct ; aucune attribution ou notification automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : portail entreprises, signatures, notifications consenties et enforcement serveur.

### Lots 207-210 effectués, push GitHub après chaque lot (2026-12-29)
Travaux listés ci-dessus avant exécution, provisions, notes de frais, réceptions travaux et consultations entreprises détaillés en écrans testés, CDC + brainstorm conservés, suite complète 209/209 verte, version 3.6.0, scan secrets ciblé 0, push GitHub DIAVICIN- après chaque lot, aucun déploiement Vercel tenté (limite FREE, aucun paiement), alias production lot 107, déploiement unique 108-210 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

## Lots 211-214 listés avant exécution (2026-12-29, continuation automatique production, push GitHub après chaque lot)

### Lot 211 — Autorisations urbanisme · permis préparés
- Travaux avant : titre foncier/programme/pièces, dépôt et observations saisis, validité paramétrée société, approbateur distinct ; aucun délai réglementaire inventé ni décision automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : dépôt officiel, observations administration, affichage et conformité serveur.

### Lot 212 — Bornage · géomètre préparés
- Travaux avant : titre foncier/limites, mesures et photos terrain, voisins convoqués/présences, géomètre et approbateur distincts ; aucune mesure ou validation automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : géomètre agréé, convocation voisins, PV signé et conservation foncière serveur.

### Lot 213 — Études techniques · bureaux de contrôle préparés
- Travaux avant : périmètre/normes saisies/échéance, rapports versionnés, réserves et responsables, bureau et approbateur distincts ; aucune norme inventée ni levée automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : rapports signés, levée des réserves, GED et verrous chantier serveur.

### Lot 214 — Mandats agences · commercialisation préparés
- Travaux avant : agence/lots/dates, commission paramétrée société, consentement et canaux autorisés, commercial et approbateur distincts ; aucun taux inventé ni publication automatique.
- Test : dossier complet, champ critique absent, garde-fou métier, auto-validation.
- Reste après : mandats signés, portail agences, commissions sur encaissé et notifications consenties serveur.

### Lots 211-214 effectués, push GitHub après chaque lot (2026-12-29)
Travaux listés ci-dessus avant exécution, autorisations urbanisme, bornage, études techniques et mandats agences détaillés en écrans testés, CDC + brainstorm conservés, suite complète 213/213 verte, version 3.7.0, scan secrets ciblé 0, push GitHub DIAVICIN- après chaque lot, aucun déploiement Vercel tenté (limite FREE, aucun paiement), alias production lot 107, déploiement unique 108-214 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

### Lot 215 — Actes notariés · vente préparés
- Travaux avant : dossier acquéreur/lot/TF, pièces et solde saisis, notaire et approbateur distincts ; aucune signature, aucun acte ni transfert automatique.
- Test : dossier complet, pièce/solde absent, garde-fou métier, auto-validation.
- Reste après : notaire, acte signé, conservation foncière et posting serveur.

### Lot 216 — Livraison · remise des clés préparée
- Travaux avant : lot/acquéreur, PV et réserves, compteurs/photos, remettant et approbateur distincts ; aucune remise ni clôture automatique.
- Test : dossier complet, PV/réserve absent, garde-fou métier, auto-validation.
- Reste après : PV signé, clés, garanties/SAV et portail acquéreur serveur.

### Lot 217 — Copropriété · appels de charges préparés
- Travaux avant : immeuble/période, tantièmes et budget saisis, répartition en centimes exacts, syndic et approbateur distincts ; aucun appel ni prélèvement automatique.
- Test : répartition exacte, tantièmes incohérents, garde-fou métier, auto-validation.
- Reste après : appels émis, encaissements, relances consenties et comptabilité serveur.

### Lot 218 — Mainlevées · garanties hypothécaires préparées
- Travaux avant : garantie/TF/créancier, solde et pièces saisis, banque et approbateur distincts ; aucune mainlevée ni radiation automatique.
- Test : dossier complet, solde/pièce absent, garde-fou métier, auto-validation.
- Reste après : banque, acte de mainlevée, conservation foncière et journal signé serveur.

### Lots 215-218 effectués, push GitHub après chaque lot (2026-12-29)
Travaux listés ci-dessus avant exécution, actes notariés, remise des clés, appels de charges et mainlevées détaillés en écrans testés, CDC + brainstorm conservés, suite complète 217/217 verte, version 3.8.0, scan secrets ciblé 0, push GitHub DIAVICIN- après chaque lot, aucun déploiement Vercel tenté (limite FREE, aucun paiement), alias production lot 107, déploiement unique 108-218 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.


### Lot 219 — Finance · provenance des chiffres et hypothèses
- Travaux avant : patterns de gouvernance finance réécrits en français, sans copie textuelle du pack externe ; statuts fait sourcé/dérivé/hypothèse/non résolu adaptés CGNC, TVA/IS/IR paramétrés, VEFA/séquestre/TF.
- Test : pièce source, formule dérivée, hypothèse approuvée distincte, non-résolu bloquant.
- Reste après : registre serveur, pièces GED, versions approuvées et file d'exceptions.

### Lot 220 — Finance · portes de validation et contrôles indépendants
- Travaux avant : conception, hypothèses, modèle intégré, usage décisionnel ; séparation constructeur/relecteur/approbateur, anti-plug, bilan équilibré insuffisant seul.
- Test : porte complète, plug, auto-revue, séquestre non isolé, décision sans limites/sensibilités.
- Reste après : enforcement serveur, journal signé, preuves et recette.

### Lot 221 — Finance · trois états, BFR VEFA et trésorerie
- Travaux avant : résultat/bilan/flux en centimes exacts, stocks/TF/travaux, créances/appels VEFA, séquestre isolé, BFR et trésorerie 13 semaines ; aucun taux inventé.
- Test : modèle équilibré et réconcilié, bilan faux, trésorerie fausse, champs manquants.
- Reste après : posting CGNC, alimentation FK, rapprochement bancaire et snapshots serveur.

### Lot 222 — Finance · rolling forecast, KPI justifiés et valorisation prudente
- Travaux avant : drivers lots/prix/jalons/coûts, réel figé + prévision versionnée, KPI formule/substitution/population/période/source, DCF seulement sous hypothèses approuvées.
- Test : écart, KPI justifié, dénominateur nul nd, DCF conditionné et refus sans source/approbation.
- Reste après : drivers FK, snapshots KPI, seuils société, UAT et porte décisionnelle serveur.

### Lots 219-222 effectués, push GitHub après chaque lot (2026-12-29)
Travaux listés ci-dessus avant exécution, patterns finance à forte valeur réécrits en français sans copie du pack externe et adaptés Maroc/immobilier : provenance/hypothèses, portes/contrôles indépendants, trois états/BFR VEFA/trésorerie, rolling forecast/KPI justifiés/valorisation prudente. Suite complète 221/221 verte, version 3.9.0, scan secrets ciblé 0, push GitHub DIAVICIN- après chaque lot, aucun déploiement Vercel tenté (limite FREE), alias production lot 107, déploiement unique 108-222 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

### Lot 223 — Finance · dette, covenants et liquidité programme
- Travaux avant : échéancier dette en centimes exacts, covenants seulement paramétrés par contrat/société, liquidité disponible hors séquestre, marge avant rupture et approbation distincte ; aucun seuil bancaire inventé.
- Test : échéancier équilibré, covenant respecté/rompu, séquestre exclu, paramètres manquants bloquants.
- Reste après : contrats bancaires signés, tirages/remboursements serveur, alertes consenties et preuves.

### Lot 224 — Finance · optimisation du BFR immobilier
- Travaux avant : créances VEFA, stocks/travaux, dettes fournisseurs et avances en centimes exacts, leviers proposés sans action automatique, impacts trésorerie/résultat distingués.
- Test : BFR et jours seulement si base sourcée, levier chiffré, dénominateur nul nd, aucune relance/paiement automatique.
- Reste après : alimentation FK, relances consenties, plans fournisseurs approuvés et snapshots serveur.

### Lot 225 — Finance · coût du capital et comparables prudents
- Travaux avant : coût dette/capitaux propres et pondérations seulement sourcés/versionnés, comparables avec population/période/exclusions, aucun objectif ni taux inventé.
- Test : WACC calculé sous paramètres approuvés, pondérations invalides refusées, comparable incomplet nd.
- Reste après : sources externes datées, revue experte, UAT et porte décisionnelle serveur.

### Lot 226 — Finance · audit modèle, passation et preuves
- Travaux avant : inventaire sources/hypothèses/formules/contrôles, écarts ouverts, propriétaire/relecteur distincts, passation versionnée et limites explicites ; aucune signature inventée.
- Test : dossier complet prêt à revue, écart critique bloquant, auto-revue refusée, passation incomplète signalée.
- Reste après : journal signé serveur, preuves PR/UAT/SEC/NFR, recette et archivage probant.

### Lots 223-226 effectués, push GitHub après chaque lot (2026-12-29)
Travaux listés ci-dessus avant exécution, patterns finance à forte valeur réécrits en français sans copie du pack externe et adaptés Maroc/immobilier : dette/covenants/liquidité hors séquestre, optimisation BFR, coût du capital/comparables prudents, audit modèle/passation/preuves. Suite complète 225/225 verte, version 4.0.0, scan secrets ciblé 0, push GitHub DIAVICIN- après chaque lot, aucun déploiement Vercel tenté (limite FREE), alias production lot 107, déploiement unique 108-226 dès fenêtre ouverte (programmé demain vers 08 h 45). Points suivants : déploiement regroupé + READY/SSO, arbitrages ADR/risques, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, portes P0 externes, production NO-GO.

### Lot 227 — Recouvrement et contentieux créances
- Travaux avant : créance VEFA/locative/charges en centimes, échéance et ancienneté, relances consenties tracées, échéancier négocié approuvé distinctement, passage contentieux seulement décision humaine motivée ; aucune relance, pénalité ni procédure automatique, aucun taux inventé.
- Test : ancienneté et reste dû exacts, échéancier équilibré au centime, auto-approbation refusée, contentieux sans motif/relances refusé.
- Reste après : envois consentis serveur, avocat/huissier, provisions et posting CGNC, journal signé.

### Lot 228 — Contrôles réglementaires équipements
- Travaux avant : équipement (ascenseur, groupe, pompe, VMC, incendie), périodicité seulement paramétrée/sourcée par société, dernier contrôle et prochaine échéance, rapport versionné, réserve bloquante, validateur distinct ; aucune conformité déclarée automatiquement.
- Test : échéance calculée depuis périodicité saisie, retard signalé, réserve critique bloquante, périodicité absente = nd.
- Reste après : organismes de contrôle, rapports signés GED, alertes consenties, preuves serveur.

### Lot 229 — Parties communes · entretien, gardiennage, nettoyage
- Travaux avant : périmètre résidence/parties communes, contrat prestataire et SLA paramétrés société, passages planifiés/réalisés, incidents, validation distincte avant facturation préparée ; aucun paiement ni renouvellement automatique.
- Test : taux de réalisation exact, passage manquant signalé, facturation préparée seulement si validée distinctement.
- Reste après : portail prestataires, pointage terrain, factures/posting, signatures serveur.

### Lot 230 — Parkings, box et caves · accessoires
- Travaux avant : accessoire rattaché programme/lot, statut et attribution anti-double, prix en centimes, acte/mandat lié, approbateur distinct ; aucune vente/location automatique.
- Test : double attribution refusée, prix/reste exacts, attribution sans approbateur distinct refusée.
- Reste après : actes signés, conservation foncière, encaissements/posting, portail acquéreur serveur.

### Lots 227-230 effectués, push GitHub après chaque lot (2026-12-30)
Travaux listés ci-dessus avant exécution : recouvrement/contentieux, contrôles équipements, parties communes, parkings/box/caves. Suite complète 229/229 verte, version 4.1.0, scan secrets ciblé 0 à chaque lot, push GitHub DIAVICIN- après chaque lot, aucun déploiement Vercel tenté (déploiement regroupé programmé 08 h 45, non doublé), alias production lot 107. Points suivants : déploiement regroupé lots 108-230 + READY/SSO par la tâche programmée, décision GitHub privé/renommage, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, ADR, portes P0 externes, production NO-GO.

### Lot 231 — Visites de commercialisation · rendez-vous prospects
- Travaux avant : prospect/lot/programme, créneau et commercial anti-double, consentement de contact tracé, compte rendu et suite proposée, validation distincte ; aucune confirmation, relance ni réservation automatique.
- Test : créneau libre prêt, conflit commercial/lot refusé, consentement absent bloquant, auto-validation refusée.
- Reste après : agenda serveur, notifications consenties, portail prospect et journal signé.

### Lot 232 — État des lieux locatif · entrée et sortie
- Travaux avant : bail/lot, pièces, compteurs et photos versionnées, dégradations chiffrées en centimes avec justificatifs, retenue seulement paramétrée et justifiée société, signataires distincts ; aucune retenue, facturation ni remboursement automatique.
- Test : dossier complet et écart exact, justificatif absent bloquant, retenue supérieure au dépôt refusée, auto-validation refusée.
- Reste après : signatures, GED/OCR, dépôt de garantie et posting serveur.

### Lot 233 — Assurances chantier · polices et attestations
- Travaux avant : programme/chantier, assureur, police et attestation versionnées, garanties, période et prime saisies en centimes, échéance calculée, réserve bloquante, validateur distinct ; aucune souscription, renouvellement ni déclaration automatique, aucun taux/délai inventé.
- Test : police en vigueur prête, attestation expirée/absente bloquante, prime incohérente refusée, auto-validation refusée.
- Reste après : assureur/courtier, attestations signées GED, sinistres et alertes consenties serveur.

### Lot 234 — Clés et badges · accès résidence
- Travaux avant : clé/badge rattaché résidence/lot/zone, inventaire et détenteur anti-double, remise et révocation tracées avec motif, approbateur distinct ; aucune activation, désactivation ni ouverture automatique.
- Test : attribution prête, double détention refusée, révocation sans motif refusée, auto-validation refusée.
- Reste après : contrôle d'accès physique, journal d'accès, portail résident et révocation serveur.

### Lots 231-234 effectués, push GitHub après chaque lot (2026-12-30)
Travaux listés ci-dessus avant exécution : visites de commercialisation, état des lieux locatif, assurances chantier, clés/badges d’accès. Suite complète 233/233 verte, version 4.2.0, scan secrets ciblé 0 à chaque lot, push GitHub DIAVICIN- après chaque lot, aucun déploiement Vercel tenté (déploiement regroupé programmé 08 h 45, non doublé), alias production lot 107. Points suivants : déploiement regroupé lots 108-234 + READY/SSO par la tâche programmée, décision GitHub privé/renommage, serveur Neon/RLS/162/RBAC-ABAC/produits distincts, recette signée, ADR, portes P0 externes, production NO-GO.

### Lots 235-238 — Éléments restants audit, serveur/structurel non bloqués (2026-12-30)
Travaux listés avant exécution, passage aux éléments restants de l'audit, sans doubler le déploiement regroupé programmé 08 h 45, sans secret, production NO-GO :
- Lot 235 RBAC+ABAC serveur : décision fail-closed rôle×action, produit Business/SaaS/Portail, société/tenant, statut verrouillé, seuil société paramétré, séparation des tâches ; branché sur transitions /api/records ; test refus inter-tenant/produit/verrouillé/seuil/auto-approbation.
- Lot 236 Neon/RLS préparés : migration FORCE RLS + rôle applicatif NOBYPASSRLS sans mot de passe, preuve tenant A/B transactionnelle rollback, sauvegarde/restauration checklist ; aucun secret, aucune migration lancée ; test statique du pack SQL/docs.
- Lot 237 Admin/session/MFA préparés : politique session (expiration, révocation par version, produit/société), machine d'états enrôlement MFA fail-closed, portes booléennes sans valeur ; test révocation/expiration/enrôlement incomplet refusés.
- Lot 238 Cloudinary/GED préparés : politique upload signée types/tailles/dossier tenant, SHA-256 requis, OCR validation humaine, quarantaine ; branché sur /api/cloudinary/sign ; test type/taille/hash refusés, secret jamais exposé.
- Après chaque lot : suite complète, scan secrets ciblé, journal LOTS/état/README, push GitHub DIAVICIN- du lot, tête distante vérifiée. Restant après : saisies sécurisées Neon/admin/Cloudinary par Yassine, preuves serveur réelles, recette signée, ADR, déploiement regroupé 08 h 45 par la tâche programmée.

### Lots 239-242 — Éléments restants audit, serveur/structurel non bloqués (2026-12-30)
Travaux listés avant exécution, sans doubler le déploiement regroupé programmé 08 h 45, sans secret ni donnée réelle, production NO-GO :
- Lot 239 Enforcement routes serveur : registre des routes API, méthode/action/produit, garde RBAC+ABAC fail-closed branchée Cloudinary, routes publiques limitées health/gates/me ; test route inconnue/méthode/produit/tenant refusés.
- Lot 240 FK/modèle 162 préparés : graphe tables/relations, FK composites tenant, orphelins/cycles signalés, compte cible 162 sans migration déclarée ; test relation valide/croisée/orpheline.
- Lot 241 Posting CGNC préparé : lignes débit/crédit centimes exacts, comptes/période/pièce requis, équilibre, approbateur distinct, zéro écriture automatique ; test équilibré/déséquilibré/période fermée/auto-approbation.
- Lot 242 KPI serveur/seuils préparés : snapshot tenant/société/période, formule/substitution/justification/source/fraîcheur, seuil seulement paramétré société, alerte proposée seulement ; test nd dénominateur nul/seuil absent/périmé.
- Après chaque lot : suite complète, scan secrets ciblé, journal LOTS/état/README, push GitHub DIAVICIN- du lot, tête distante vérifiée. Restant après : saisies sécurisées Neon/admin/Cloudinary, migrations/preuves réelles, recette signée, ADR, déploiement regroupé 08 h 45.

### Lots 243-246 — Restants non bloqués + préparation demain/quotidien (2026-12-30)
Travaux listés avant exécution, sans secret ni donnée réelle, production NO-GO :
- Lot 243 Journal d'audit chaîné serveur préparé : empreinte SHA-256 chaînée, séquence tenant, masquage, vérification rupture ; aucune écriture automatique.
- Lot 244 Produits distincts préparés : registre Business/SaaS Administration/Portails, comptes/journaux/interfaces séparés, croisement refusé fail-closed.
- Lot 245 Plan quotidien et travaux de demain : docs/PLAN-QUOTIDIEN-DEMAIN.md, routine chaque jour (vérifier pause, lots restants, tests, scan, push chaque lot, déploiement regroupé FREE si quota, bilan effectué/restant/demain), ordre demain 2026-12-31.
- Lot 246 Préparation portes P0 : checklist noms seuls Neon/admin/Cloudinary/recette/ADR, état prêt/non prêt sans valeur, aucune saisie ni activation.
- Après chaque lot : suite complète, scan secrets ciblé, journal, push GitHub. Puis déploiement regroupé Vercel FREE lots 243-246 si quota, READY/SSO, arrêt si 402, aucun paiement.


## ROAD-01 — Réconciliation 31/12/2026
Le registre courant est [TODO-MAITRE-DIAVICIN.md](TODO-MAITRE-DIAVICIN.md) ; l'état historique ci-dessus est conservé. ERP-00/00B-C-D, UX-P1, COL-01, ERP-01A/B/C rapprochés avec main 05b1608b, 249/249 suites lors d'ERP-01C, 13 portes P0 ouvertes. Prochain ordre : ERP-01D contrats 288 formulaires / recette DB / CRUD, ERP-02..10 selon dépendances. Aucun déploiement, secret ou donnée réelle. Preview Vercel bloquée connexion personnelle. Postman arrêté.

Travaux immédiats ERP-01D-A planifiés : classifier 173+115 formulaires à partir des seuls catalogues publics actuels, vérifier modes et droits, tests ciblés + suite, journal et push main.


## ERP-01D-A — Contrats formulaires (31/12/2026)
Plan : inventorier les 288 écrans publics, séparer modes et droits, contrôler champs côté serveur. Effectué : 173 natifs / 3 826 contrôles, 119 contrats génériques Preview préparés, 54 spécialisés refusés, 5 formulaires avec claim lot, 115 brouillons historiques / 1 645 champs sans API. Générateur et matrice [ERP-01D-A-contrats-formulaires.md](ERP-01D-A-contrats-formulaires.md), identifiants historiques non réexportés ; refus champs hors contrat, type/date invalide et listes non cataloguées ; tests ciblés 2/2, suite 250/250. Restant : pilote/migration/recette DB, CRUD spécialisés et édition, intégration UI, preuves réelles, droits historiques. NO-GO, pas de déploiement.

Prochain lot ERP-01D-B : préparer harness PostgreSQL dédié fictif avec rôle restreint, contrôle permissions effectives, isolation A/B et concurrence ; pas de connexion/migration sans cible autorisée.


## ERP-01D-B — Recette PostgreSQL Preview (31/12/2026)
Effectué : vérification renforcée des droits effectifs (rôle direct/hérité, RLS effective, privilèges excessifs), harness 12 preuves, garde base jetable et dry-run sans connexion, tests simulés 2/2, suite 251/251. [Plan de preuve](ERP-01D-B-preuve-preview.md). Installation pg offline ENOTCACHED sortie 1 ; aucun lock, serveur ni connexion. Restant : environnement autorisé avec registre, cible DB fictive Yassine, exécution 12 preuves réelles, restore RPO/RTO, aucun déploiement. ERP-01D-A preuve commit cd2faaca9f97.

Prochain ERP-01D-C : édition brouillon/version, créateur, référence et lot immuables, contrôle ABAC, SQL/audit et tests ; aucun module spécialisé activé.


## ERP-01D-C — Édition brouillons Preview (31/12/2026)
Effectué : PATCH /api/records, relecture verrouillée, version optimiste, seul créateur Brouillon/Rejeté, référence/lot immuables, audit record.update transactionnel, migration trigger préparée ; 119 contrats update préparés, aucun durable prouvé, 54 spécialisés et 115 historiques hors API. Ciblés 3/3, suite 252/252. [Rapport](ERP-01D-C-edition-preview.md). Restant DB/migration/HTTP UI et spécialisée, preuve réelle, seuils et droits métier. ERP-01D-B commit a7f83353070d. Prochain : ERP-02A finance CGNC, période et journal contrôlé, puis ERP-02B. NO-GO.

Prochain ERP-02A : journal/plan/période, préparation et validation distinctes, clé source stable et contrepassation ; aucun compte/taux métier inventé.


## ERP-02A — Journal CGNC préparé (31/12/2026)
Effectué : contrats proposition/empreinte, relecture source version/période ouverte/journal/comptes/centimes, validation humaine distincte et second approbateur si politique confirmée, contrepassation ; SQL 6 tables spécialisées FORCE RLS, unicité source/contrepassation, verrou période, équilibre différé et immutabilité. Aucun droit au runtime, aucune route/écriture réelle. Ciblé 1/1, suite 253/253. [Rapport](ERP-02A-journal-cgnc.md). ERP-01D-C commit 43f527dfb78c. Restant : plan comptable/seuils expert, DB/migrations, journal numéroté et posting transactionnel humain prouvé, audit et états. Prochain ERP-02B banque/fiscal/trésorerie. NO-GO.

Prochain ERP-02B : rapprochement banque, contrôles sens/compte/devise/tenant, allocations et risque de doublon, fiscalité datée et trésorerie sans taux inventés.

### ERP-02B — banque, fiscalité et trésorerie
Contrats locaux originaux : import bancaire normalisé avec contrôle des soldes et doublons, rapprochement directionnel et allocations partielles, dossier fiscal avec règles datées approuvées, prévision 13 semaines avec distinction prévision/réalisé et résiduel. Aucune déclaration, écriture ni paiement automatique. Preuve : `tests/erp02b-finance.test.js`, suite 254/254. Sans connexion ni données réelles ; intégration transactionnelle, validation métier et preuve Preview restent ouvertes. Voir `docs/ERP-02B-banque-fiscalite-tresorerie.md`.

Prochain lot ERP-03A : contrôler les contrats de chaîne commerciale/achats, versions, références, quantités et approbations humaines ; aucun posting automatique.

### ERP-03A — chaînes commerciales et achats
Contrat serveur local : devis/commande/livraison/facture/règlement et commande/réception/facture/règlement, source/version, tenant/tiers/devise, validation indépendante, allocations par ligne et paiements partiels. Aucun acte automatique. Preuve : `tests/erp03a-trade.test.js`, suite 255/255. Reste intégration, concurrence, référentiels, budget, avoirs, taxes et VEFA dédiés. Voir `docs/ERP-03A-chaines-commerciales-achats.md`.

Prochain ERP-03B : contrats de référentiels, demande/offres et contrôle d'engagement budget par dimensions et version ; aucune réservation comptable ni sélection automatique.

### ERP-03B — référentiels, offres et engagement
Contrat local maître tiers/articles/tarifs approuvés et versionnés, demande/offres comparables/choix humain, politique datée, budget analytique disponible et engagements/consommation/libération. Preuve : `tests/erp03b-procurement.test.js`, suite 256/256. Reste intégration A/B, DB et verrou atomique, seuils et droits métier à confirmer, avoirs/VEFA spécialisés. Voir `docs/ERP-03B-referentiels-engagement.md`.

Prochain ERP-04 : contrat stock physique distinct du stock immobilier, valorisation explicite FIFO/CMP à approuver, transferts et inventaires sans mouvement ni posting automatique.

### ERP-04 — stocks physiques
Contrat local multi-entrepôts distinct des lots immobiliers : FIFO/CMP explicite, couches, lots/séries, transfert conservatif, entrées/sorties/inventaire, contrôle des versions et de la période. Preuve : `tests/erp04-physical-stock.test.js`, suite 257/257. Reste politique de valorisation approuvée, comptes CGNC, concurrence DB, retours/coûts accessoires/précision fractionnaire et UI. Voir `docs/ERP-04-stock-physique.md`.

Prochain ERP-05A : référentiel immobilier canonique, versions/états, revendication et transfert réservation→VEFA sans libération intermédiaire, préparation sans migration réelle.

### ERP-05A — référentiel immobilier
Contrat local terrain/programme/bâtiment/niveau/unité, identités et versions tenant, proposition de transfert atomique revendication réservation → VEFA sans libération. SQL fermé par défaut préparé (6 tables et version revendication), non exécuté. Preuve : `tests/erp05a-real-estate.test.js`, suite 258/258. Restent validation métier/notaire, migration, route spécialisée transactionnelle, audit, concurrence Preview. Voir `docs/ERP-05A-immobilier-canonique.md`.

Prochain ERP-05B : contrats versionnés, appels et encaissements/séquestres, dossier notaire/livraison, contrôle travaux ; les modalités juridiques et financières réelles exigent expert et Yassine.

### ERP-05B — VEFA/séquestre et chantier
Contrats locaux : dossier/pièces, avenants, échéancier, appels/paiements, séquestre et remboursements rapprochés, marché/situations/retenues/PV/réserves. Aucun acte, taux ou écriture automatique. Preuve : `tests/erp05b-vefa.test.js`, suite 259/259. Restent règles approuvées notaire/expert, GED/DB/banque/posting, acte/livraison/SAV, concurrence et Preview. Voir `docs/ERP-05B-vefa-et-chantier.md`.

Prochain ERP-05C : contrats locatif/syndic/patrimoine et SAV, répartition vérifiable, preuves et validations, sans détermination de règles locales ni envoi automatique.

### ERP-05C — locatif, syndic et patrimoine
Contrats locaux : bail/mandat, indexation explicitement approuvée, périodes/loyers/charges/paiements, résolution AG et répartition exacte, tickets patrimoine/SAV/HSE avec preuves. Preuve : `tests/erp05c-property-services.test.js`, suite 260/260. Restent périmètre pilote, règles locales, prorata/régularisation/mandats, intégration et preuve Preview. Voir `docs/ERP-05C-locatif-syndic-patrimoine.md`.

Prochain ERP-06A : moteur contrôlé des 192 KPI validés, dictionnaire connu, sources et dimensions/version, ND ≠ zéro, preuves et alertes proposées.

### ERP-06A — 192 KPI et snapshots
Contrat synchronisé sur dictionnaire public validé 192/15/21, sources/formulaires approuvés par variable, versions/tenant/période/périmètre, ND ≠ zéro, fraîcheur et seuils, aucune alerte automatique. Correction UI soustraction avec b=0 et substitution justifiée. Preuve : `tests/erp06a-kpi.test.js`, contrôle anti-dérive et suite 261/261. Restent mappings métier exacts des 192, extraction SQL/DB, historique, drill-down, preuve Preview. Voir `docs/ERP-06A-kpi-sources-snapshots.md`.

Prochain ERP-06B : restitutions BI contrôlées et comparables, budget/FP&A, rapprochement source, droits et export ; aucune valeur réelle ni publication externe.

### ERP-06B — BI et contrôle de gestion
Contrat local restitution snapshots par périmètre, habilitations lecture/export/drill-down, comparaison même mapping, budget/réel/scénarios FP&A, marges et contrôles trois états/BFR/SPI/CPI. Preuve : `tests/erp06b-bi.test.js`, suite 262/262. Restent mappings et données autoritatives, intégration UI, consolidation/eliminations, SQL, recette UAT. Voir `docs/ERP-06B-bi-controle-gestion.md`.

Prochain ERP-07 : audit RH/paie DIAVICIN, droits spécialisés, confidentialité et règles datées approuvées ; ne pas activer de route généraliste ni calcul social réel sans décision experte.

### ERP-07 — RH/paie DIAVICIN
Audit des vues et refus route générique ; contrat habilitations spécialisées par salarié, sans override admin, rapprochement des composants paie approuvés et congés/calendrier validés. Preuve : `tests/erp07-hr.test.js`, suite 263/263. Restent rôles RH/DAF, règles CNSS/AMO/IR expertes, confidentialité durable, DB et Preview. Voir `docs/ERP-07-rh-paie-confidentialite.md`.

Prochain ERP-08A/COL-02 : retest OpenAlex au plus une fois si éligible, Crossref métadonnées publiques, qualification FREE et licences ; aucune clé ni contournement de quota.

### INT-02C — Finance / Lettrage
Travaux : exploiter la lecture tenant des lignes du ledger par période et les droits déjà disponibles ; afficher centimes exacts et statut ND, sans proposer d'allocation par simple égalité de montants. Tester refus rôle/périmètre/période et droits excessifs, SQL embarqué, test UI statique et non-régression. Restant : modèle auxiliaire, allocations, validation humaine et preuve distante.

### INT-03B — Commercial / référentiels
Travaux : unités et devises observées dans articles/tarifs versionnés ; tester la dernière version, séparation A/B, droits excessifs, refus produit externe et absence de taux inventés. Restant : nomenclatures, taxes et change approuvés, portails isolés.

### INT-04B — Immobilier / locatif
Travaux : compter les états canoniques par titre et programme, signaler revendications/sources incohérentes, sans décision de disponibilité ; tester isolation et refus de rôle externe. Locatif et portails restent dépendants des modèles canoniques et de la portée par dossier.

### INT-06B — RH / Paie
Travaux : scopes par action pour congés et préparation paie, sans données individuelles ; tester refus du produit portail, actions hors périmètre, doublons, dernière version révoquée, isolation tenant. Restant : dossiers canoniques et validation métier/confidentielle.

### INT-08A — GED/OCR
Travaux : agrégats de métadonnées sans fichiers, migration SELECT colonnes limitée, refus produit/rôle, RLS tenant A/B, aucun OCR validé automatiquement. Restant : stockage privé, scan, preuves documentaires et revue humaine.

### INT-HIST-02 — Registre 288
Travaux : réconcilier les contrats natifs et matrice spécialisée avec les 115 ordinals historiques, classifier les priorités de revue, vérifier unicité et dérive. Pas de fusion destructive ni migration automatique.

### INT-DB-01 — PostgreSQL/RLS
Travaux : cible dédiée FREE, branche vierge, exécuter les migrations versionnées ; vérifier rôle et FORCE, A/B lecture et refus écriture croisée, unicité concurrente et récupération à un point antérieur. Aucune configuration runtime secrète.

### INT-SEC-FIN-OCR
Travaux : aligner le contrôle de rôle runtime sur la migration, protéger la précision de la chaîne, prouver commit/rollback audit SQL et ledger équilibré/immutabilité sur branche fictive, moteur OCR local. Restant authentification/MFA, ancrage, politiques métier et GED réelle.

### INT-REC-01 — Recette locale et P0
Chromium 1440/390/320 px, six états axe sans violation après deux corrections. Script de déploiement limité à Preview. Revue des 13 P0 dans [les preuves](INT-REC-01-PREUVES-NAVIGATEUR.md) ; 13 ouvertes, validation Preview et humaine requise.

### INT-09A — Exceptions / OCR / RH
Exceptions génériques par statut, file OCR à vérifier, habilitations employés/bulletins ciblées. 19 consultations partielles, 4 habilitations seules, 31 non raccordés. [Preuves](INT-09A-PREUVES.md). 13 P0 ouvertes.

### INT-HIST-03 — Plan de migration sans écriture
File ordinale 115 et contrôle de décisions/provenance/cible en dry-run, aucune décision supposée. [Preuves](INT-HIST-03-PLAN-DE-MIGRATION.md). 115 décisions à valider.

### INT-SEC-02 — MFA, CGNC et Cloudinary Free
Limite GED 10 Mio, secret MFA Base32 canonique et fenêtre bornée, refus version source nulle et compte ambigu. [Preuves](INT-SEC-02-PREUVES.md). Aucune activation, 13 P0 ouvertes.

### INT-REC-02 — Recette spécialisée locale
Deux panneaux à trois largeurs, clavier, purge de contexte/session et axe sans violation. [Preuves](INT-REC-02-PREUVES.md). API simulées, 13 P0 ouvertes.

### INT-09B — Versions GED
13e migration Neon additive, 26 tables FORCE RLS, versionnage empreintes isolé A/B. [Preuves](INT-09B-PREUVES.md). 20 consultations partielles, 4 habilitations seules, 30 non raccordés ; 13 P0 ouvertes.

### INT-09C — Circuits et délégations
14e migration, 28 tables FORCE RLS, propositions versionnées et contrôle sujet/tenant sans effet de permission. [Preuves](INT-09C-PREUVES.md). 22 partiels, 4 habilitations, 28 non raccordés ; 13 P0 ouvertes.

### INT-AUTH02 — Sessions durables
Contrôle PostgreSQL par sujet, JTI, révocation/inactivité et rejeu MFA. [Preuves](INT-AUTH02-PREUVES.md). P0 sessions non fermée sans preuve runtime.

### INT-SPECIAL01 — Propositions spécialisées
5 parcours typés versionnés, création/édition/soumission/revue, aucun effet métier. [Preuves](INT-SPECIAL01-PREUVES.md). 27 partiels, 4 habilitations seules, 23 non raccordés.

### INT-PORTAL01 — Six écrans portails
Dossiers par sujet, demandes et consentements, API dédiée, RLS, aucun envoi. [Preuves](INT-PORTAL01-PREUVES.md). 33 partiels, 4 habilitations seules, 17 non raccordés.

### INT-SAAS01 — Six écrans SaaS
Registres de simulation typés, références composites, opérateur SaaS distinct, zéro facturation. [Preuves](INT-SAAS01-PREUVES.md). 39 partiels, 4 habilitations seules, 11 non raccordés.

### INT-HR02 — Douze dossiers RH/Paie
Consultation synthétique sous habilitation par salarié, révocation effective, aucun calcul certifié. [Preuves](INT-HR02-PREUVES.md). 51 partiels, 0 habilitations seules, 3 non raccordés.

### INT-OPS03 — Sauvegarde et GED
Restauration fixture AES-GCM, manifestes et intentions GED sous périmètre. [Preuves](INT-OPS03-PREUVES.md). 54 partiels, 0 non raccordés, 0 habilitations seules, 13 P0 ouvertes.

INT-REC03 (01/01/2027) : 20 migrations cumulées et 44 FORCE RLS locales, 54 spécialisés partiels, 115 historiques à qualifier ; 0/13 P0, Preview ancienne. Voir [preuves INT-REC03](INT-REC03-PREUVES.md).
