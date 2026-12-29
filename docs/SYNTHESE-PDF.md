# DIAVICIN — Synthèse exhaustive des PDF DIAVIFIN

> Nouvel ERP immobilier, tous postes. Synthèse de conception issue uniquement des 4 PDF fournis.
> Aucun secret, aucune donnée réelle, aucun identifiant d'accès n'est repris dans ce document.
> Les noms de variables d'environnement, URLs de déploiement et noms de comptes cités dans les sources sont volontairement omis.
> « DIAVICIN » est le nom du nouveau projet ; les sources parlent de « DIAVIFIN » (existant) et d'« ORO / ORO-STOCKS » (module immobilier existant). Ne pas confondre les trois.

## 0. Sources, compteurs et hiérarchie de lecture

| # | Fichier source | Pages | Mots extraits | Nature |
|---|---|---:|---:|---|
| 1 | `DIAVIFIN_DOSSIER_MAITRE_COMPLET_V5_1_t8r9.pdf` | 268 | 71 090 | Compilation V5 du 28/12/2026 : 8 documents sources (257 p.) + garde/navigation/intercalaires |
| 2 | `Reprise_du_projet_DIAVIFIN__1__3_1lxh.pdf` | 28 | 3 687 | Conversation de cadrage (aussi partie 07 du dossier maître, p. 208–235) |
| 3 | `Questions_sur_le_d_p_t_Diavifin__1__2_brkv.pdf` | 32 | 5 836 | Conversation technique sur le dépôt existant (aussi partie 08, p. 237–268) |
| 4 | `Structuration_du_cahier_des_charges_4_cg4o.pdf` | 9 | 1 709 | Conversation ayant produit l'annexe visuelle V3, l'annexe recherche V4, le CDC KPI V1 puis la compilation V5 |
| | **Total** | **337** | **82 322** | |

Composition du dossier maître V5 (parties 01→08) : V4 dossier directeur (59 p., p. 5–63) ; CDC KPI & tableaux de bord V1 (26 p., p. 65–90) ; annexe de recherche tableaux de bord (17 p., p. 92–108) ; V3 avec visuels (42 p.) ; V2 (32 p.) ; V1 référence production (21 p.) ; reprise/cadrage (28 p.) ; questions dépôt (32 p.).

**Hiérarchie en cas de divergence** (règle explicite du V5) : 1) Dossier directeur V4 ; 2) CDC KPI V1 pour l'analytique ; 3) annexe de recherche ; 4) versions V1–V3 et conversations = historique/traçabilité. Les répétitions sont volontaires et ne créent pas d'exigences distinctes.

**Avertissement central, répété dans toutes les sources** : décrire ≠ déployer. Échelle de maturité à utiliser partout : `EXISTANT-DOCUMENTÉ → CODE-PRÉSENT → MIGRATION-PRÉPARÉE → TEST-LOCAL → STAGING-VALIDÉ → PRODUCTION-VALIDÉ`, plus `À-CONCEVOIR / À-FAIRE`. Aucun passage d'un statut à l'autre par déduction ; chaque statut exige sa preuve (commit, journal d'exécution, rapport de test, recette signée…). L'existant décrit est en **NO-GO production** (`production_authorized:false`) tant que les portes du §11 ne sont pas fermées sur preuves.

### Compteurs structurants annoncés dans les sources

| Élément | Nombre annoncé | Statut |
|---|---:|---|
| Modules immobiliers cible (IMM-01→15) | 15 | Conception V4 |
| Modules socle ERP commun (CORE-01→14) | 14 | Conception V4 |
| Domaines de référence ERP-Vision/KASOFT | 7 (+ 9 solutions complémentaires non natives) | Public, non vérifié en privé |
| Formulaires catalogue existant / champs | 115 / 1 645 | Rapporté, recette visuelle inachevée |
| Formulaires ORO immobilier (+ complémentaires) | 16 (+ 4) | Code rapporté, déploiement à confirmer |
| Modèle SQL normalisé : tables / schémas / colonnes / FK / clés uniques / vues | 162 / 20 / 2 507 / 778 / 365 / 28 | Modèle de référence, installation physique non prouvée |
| Tables pilote `pilot_*` (collaboration) | 19 citées | Phase RLS 1 documentée |
| Tables ORO préparées par migration | 15 | Migration présente, non appliquée selon la source |
| KPI et variantes documentés / domaines | 192 / 15 | Catalogue de conception, données sources à cartographier |
| Lots roadmap V4 (L0→L8) / backlog DIAV-* / backlog BI-* | 9 / 19 / 12 | Priorisés P0/P1/P2 |
| Portes bloquantes production | 10 (V4) à 11 (source technique) | NO-GO maintenu |
| Preuves obligatoires PR-001→PR-010 | 10 | À collecter pour l'essentiel |
| Scénarios de recette immobilière prioritaires | 10 | + 18 UAT KPI, 6 exigences SEC, 12 NFR |

## 1. Vision produit et principes

**Positionnement** : ERP SaaS modulaire pour TPE/PME (cadrage initial : TPE/PME marocaines, SaaS multi-tenant), première verticale **immobilier de bout en bout**, autres secteurs ensuite sur socle commun. Le cycle minimal de première version utile : `programme → bâtiments → lots → prospect/acquéreur → réservation → contrat → échéancier → appel de fonds → encaissement → impayés → livraison → clôture du dossier`. Foncier, chantier, achats, location, syndic sont spécifiés dans la cible globale et livrés par lots selon le profil du client pilote.

**Cinq principes non négociables** : 1) continuité des processus (saisie unique, circulation entre fonctions ; la valeur est l'intégration, pas le nombre de menus) ; 2) préservation de l'existant apprécié (fenêtres, classement, patterns) sans refonte non justifiée ; 3) preuve avant affirmation ; 4) socle commun + domaines sectoriels (aucune règle immobilière obligatoire dans le noyau) ; 5) sécurité et traçabilité dès la conception (isolation multi-tenant, autorisations serveur + base, audit, sauvegardes testées, secrets gérés).

**Indicateur directeur** : toute opération métier suivie de son origine à son impact financier, documentaire et analytique, avec historique qui a créé/modifié/validé/annulé/comptabilisé chaque étape.

### Trois produits logiques (à ne jamais confondre)

| Produit | Utilisateurs | Responsabilités |
|---|---|---|
| DIAVIFIN/DIAVICIN **Business** | Collaborateurs des entreprises clientes | ERP quotidien : CRM, ventes, achats, opérations, immobilier, comptabilité, trésorerie, documents, reporting |
| **SaaS Administration** (éditeur) | Équipe de l'éditeur | Tenants, abonnements, plans, licences, facturation SaaS, support, consommation, supervision |
| **Portails externes** | Acquéreurs, locataires, copropriétaires, fournisseurs, partenaires | Consultation limitée, documents, échéances/paiements, demandes, échanges sécurisés |

L'administration SaaS de l'éditeur ≠ administration de l'entreprise cliente : rôles, données, journaux, interfaces distincts. L'admin SaaS ne reçoit pas automatiquement le droit de consulter les données métier des tenants.

### Trois couches fonctionnelles

1. **Socle ERP commun** : tenants, sociétés, établissements, utilisateurs, tiers, CRM de base, documents, workflow, ventes/achats génériques, comptabilité, trésorerie, audit, reporting — sans règle immobilière obligatoire.
2. **Domaine immobilier** : foncier, études, programmes, bâtiments, étages, lots, chantiers, commercialisation, contrats, VEFA, paiements, livraison, SAV, location, syndic — lié au socle par identifiants stables.
3. **Extensions sectorielles** activables par tenant et versionnées : BTP avancé, industrie, commerce, services, transport, maintenance, production, portails spécialisés, BIM/GIS.

### Navigation cible (10 entrées)

Accueil/tableau de bord (indicateurs, tâches, alertes, raccourcis, favoris) · Référentiels (tiers, sociétés, établissements, articles/services, taxes, devises, banques, unités, nomenclatures) · Gestion commerciale · Achats · Opérations (projets, stocks, chantiers, interventions, immobilisations) · Immobilier · Finance · Documents et workflows (GED, OCR, validations, signatures, notifications) · Analyse · Administration.

## 2. Tous les postes : rôles, droits et périmètres

### 2.1 Rôles système de base (existant rapporté) et cible RBAC+ABAC

Base existante : `viewer / editor / reviewer / admin`. Cible : rôle **+ attributs** (tenant, société, établissement, module, action, statut du dossier, montant, centre de coût, sensibilité). Deny-by-default, contrôle serveur **et** base (RLS), moindre privilège.

| Rôle indicatif | Droits de base | Restrictions recommandées |
|---|---|---|
| Viewer | Lecture et exports autorisés | Aucune création/modification/validation |
| Editor | Création/modification des brouillons | N'approuve pas ses propres opérations sensibles |
| Reviewer | Contrôle, commentaire, retour, approbation selon délégation | Périmètre société/module/montant limité |
| Admin tenant | Paramétrage utilisateurs, sociétés, rôles du tenant | Ne contourne ni séparation comptable ni traces |
| Finance / Comptable | Factures, règlements, écritures, rapprochements, clôtures | Séparation saisie / validation / posting ; période ouverte |
| Commercial | Prospects, visites, offres, réservations, dossiers de vente | Données personnelles limitées au portefeuille/besoin |
| Direction / DG | Rapports, validations de seuil, visibilité consolidée autorisée | Pas d'accès implicite aux secrets techniques |
| Responsable programme | Programme, lots, coûts, planning, ventes | Pas de validation de ses propres opérations sensibles si séparation requise |
| Responsable travaux | Planning, jalons, quantités, coûts, engagements, sous-traitants, réserves, qualité | — |
| Gestionnaire locatif | Biens, baux, échéances, quittances, interventions, dossiers confiés | Accès aux seuls dossiers confiés |
| Syndic / gestionnaire copropriété | Copropriétés, budgets, AG, appels, dépenses | Cloisonnement par copropriété, documents sensibles |
| Direction financière / comptabilité | CA comptabilisé, balances, créances, paiements, trésorerie, rapprochement, budget, clôture | — |
| Analyste / contrôleur de gestion | Dimensions analytiques autorisées, comparaisons, exports, KPI | — |
| Utilisateur opérationnel | Vues/listes limitées à son périmètre | Pas d'accès automatique aux données financières/personnelles sensibles |
| Auditeur | Consultation, exports tracés, historiques | Lecture seule, accès temporaire et journalisé |
| Support SaaS (éditeur) | Métadonnées de support et diagnostic | Accès exceptionnel, justifié, limité dans le temps, journalisé |
| Admin SaaS (éditeur) | Activation modules, limites de calcul, connecteurs, politiques globales | Pas d'accès automatique aux données métier des tenants |

### 2.2 Postes externes (portails) et garde-fous

| Portail | Fonctions | Garde-fous |
|---|---|---|
| Acquéreur | Suivi dossier, échéancier, appels de fonds, reçus, documents, demandes SAV | MFA/OTP selon risque, consentement, dossier propre uniquement |
| Locataire | Bail, échéances, quittances, demandes, documents, échanges | Limité au contrat et au logement |
| Copropriétaire | Appels, soldes, documents d'AG, résolutions, demandes | Droits liés au lot, à la période et à la qualité de copropriétaire |
| Fournisseur | Commandes autorisées, dépôt de facture, suivi réception/paiement | Pas d'accès au référentiel complet ni aux autres fournisseurs |
| Propriétaire (gestion locative, via AppFolio en référence) | Revenus, dépenses, contributions, distributions, occupation | Relevés propriétaires, états locatifs |

Signature électronique : prestataire et niveau de preuve adaptés au pays, au type d'acte et au risque ; une case « signé » ne vaut pas validité juridique.

### 2.3 Rôles de gouvernance projet

Product owner (priorités, périmètre, arbitrages, acceptation) · référent métier immobilier (processus, règles, pièces, statuts, cas limites, recette) · architecte/lead technique · responsable données (modèle, migrations, qualité, dictionnaire) · responsable sécurité · QA/recette · exploitation (déploiements, monitoring, sauvegardes, restauration, incidents). Chaque KPI a en plus un **propriétaire métier** responsable de sa définition et de sa validation.

## 3. Modules

### 3.1 Catalogue immobilier cible — IMM-01 à IMM-15

Sorties communes à chaque module : états, exports, pièces jointes, notifications, événements d'audit selon le sous-processus.

| ID | Module | Fonctions détaillées | Entités principales | Règle structurante |
|---|---|---|---|---|
| IMM-01 | CRM immobilier | Fiche tiers, pipeline, activités, historique, consentements, dédoublonnage, segmentation, affectation commerciale | Prospect, personne, organisation, contact, opportunité, activité, source, consentement | Prospect → affectation → action → visite → conversion client sans perte d'historique |
| IMM-02 | Foncier et maîtrise foncière | Fiche terrain, carte/localisation, propriétaires, pièces, analyse juridique, statut d'acquisition, historique des offres | Terrain, parcelle, propriétaire, titre, mandat, servitude, offre foncière, acquisition | « Acquis » seulement après validation conditions + pièces ; propriétaires et quotes-parts successives conservés |
| IMM-03 | Études et faisabilité | Fiche étude, scénarios comparés, hypothèses, risques, validations, versionnage des hypothèses | Étude, scénario, hypothèse, règle urbanistique, risque, décision d'investissement | Référencer parcelle, date, hypothèses, sources, décideur ; distinguer estimé et confirmé |
| IMM-04 | Programmes immobiliers | Liste, création, fiche programme, arborescence, documents, dashboard, budget, planning | Programme, phase, bâtiment, adresse, entité porteuse, budget, jalon | Plusieurs bâtiments/phases possibles ; tout lot dépend d'un bâtiment/niveau et d'un programme |
| IMM-05 | Bâtiments, étages et lots | Arborescence, grille des lots, fiche lot, plans, caractéristiques, historique de statut, comparaison | Bâtiment, niveau, lot, typologie, surface, caractéristique, plan, statut | Identifiant de lot unique dans le programme ; surfaces typées, unités explicites (habitable ≠ utile ≠ terrasse ≠ terrain) |
| IMM-06 | Projets et chantiers | Planning jalons, Gantt simplifié, fiche tâche, journal chantier, situation travaux, budget/réalisé | Projet, lot travaux, tâche, ressource, marché, situation, avenant, risque | Toute dépense imputée à programme / lot de travaux / centre de coût ; avenant et situation versionnés |
| IMM-07 | Achats et fournisseurs immobiliers | Fournisseurs, demande d'achat, consultation, comparaison, commande, réception, facture, suivi engagements | Fournisseur, demande, offre, commande, réception, facture, retenue, contrat | Contrôle budget disponible, séparation demandeur/approbateur, rapprochement commande-réception-facture |
| IMM-08 | Commercialisation | Catalogue lots, plan de vente, grille prix, disponibilités, calendrier visites, pipeline, commissions | Catalogue, tarif, disponibilité, visite, offre, réservation, commission | Statut commercial par transitions autorisées ; concurrence transactionnelle anti-double-réservation |
| IMM-09 | Contrats et ventes | Dossier vente, générateur de contrat, contrôle des pièces, signature, avenants, échéancier contractuel | Contrat, version, clause, signataire, condition, avenant, acte | Contrat figé à la signature (données + prix) ; les avenants n'écrasent jamais la version initiale |
| IMM-10 | VEFA, appels de fonds et paiements | Échéancier, appels de fonds, saisie paiement, allocation, rapprochement, balance acquéreur, relances | Échéance, appel, paiement, instrument, affectation, séquestre, remboursement | Decimal/numeric, devise explicite, idempotence, anti-doublon paiement, attendu vs reçu |
| IMM-11 | Livraison et SAV | Planning livraison, PV, réserves, affectation intervenant, ticket SAV, historique, clôture | Livraison, PV, réserve, garantie, intervention, ticket, remise clés | Pas de clôture sans validations/pièces requises ; réserves traçables jusqu'à levée |
| IMM-12 | Gestion locative | Portefeuille, disponibilité, bail, échéancier, quittance, relevé propriétaire, régularisation | Mandat, bail, locataire, loyer, charge, quittance, dépôt, relevé | Dates d'effet, renouvellement, indexation, prorata selon paramètres juridiques locaux validés |
| IMM-13 | Syndic et copropriété | Fiche copropriété, registre lots, AG, résolutions, budget, appels, relevés, incidents | Copropriété, tantième, copropriétaire, AG, résolution, budget, charge | Règles de répartition versionnées et explicables ; régularisation recalculable et auditable |
| IMM-14 | Comptabilité immobilière | Journal, grand livre, balance, comptes acquéreurs/fournisseurs, analytique programme, rapprochement | Compte, journal, écriture, ligne, dimension analytique, paiement, rapprochement | Aucune écriture définitive non équilibrée ; aucune écriture automatique sans règle approuvée + validation métier |
| IMM-15 | Pilotage et BI immobilière | Dashboards direction, commercial, finance, chantier, recouvrement, portefeuille locatif, syndic | Indicateur, définition KPI, snapshot, agrégat, filtre, rapport | Formule, source, fréquence, filtre tenant/société, date de fraîcheur pour chaque KPI |

Sous-modules immobiliers de la conversation de reprise (vue initiale, plus étroite) : programmes, bâtiments, étages, lots, commercialisation, réservations, contrats, échéanciers, encaissements, impayés, livraison, rentabilité ; extension ultérieure location/syndic/copropriété/patrimonial.

### 3.2 Socle ERP commun — CORE-01 à CORE-14

| ID | Domaine | Capacités communes | Dépendances |
|---|---|---|---|
| CORE-01 | Organisations | Tenant, groupe, société, établissement, exercice, devise, langue, fuseau, paramètres | Multi-tenant, identité, audit |
| CORE-02 | Tiers | Personnes, organisations, adresses, contacts, identifiants, rôles multiples, relations | CRM, ventes, achats, immobilier |
| CORE-03 | Catalogue | Articles, services, familles, unités, variantes, taxes, tarifs, comptes par défaut | Ventes, achats, stocks, projets |
| CORE-04 | Ventes | Devis, commandes, livraisons/prestations, factures, avoirs, règlements, relances | Tiers, catalogue, taxes, comptabilité |
| CORE-05 | Achats | Demandes, appels d'offres, comparatifs, commandes, réceptions, factures, échéances | Tiers, budgets, stock, comptabilité |
| CORE-06 | Stocks | Entrepôts, emplacements, lots/séries, mouvements, inventaires, valorisation, réservations | Achats, ventes, production, immobilisations |
| CORE-07 | Comptabilité | Plan comptable localisé, journaux, écritures, auxiliaires, lettrage, clôtures, états | Tous domaines à effet financier |
| CORE-08 | Trésorerie | Banques, caisses, paiements, imports, rapprochement, prévision, financement | Ventes, achats, comptabilité |
| CORE-09 | Projets | Tâches, ressources, planning, temps, coûts, budgets, jalons, marges | Achats, RH, stocks, finance |
| CORE-10 | RH (extension) | Employés, contrats, temps, congés, paie, charges selon juridiction | Identité, workflow, comptabilité |
| CORE-11 | Documents | GED, versions, métadonnées, droits, OCR, signature, archivage | Tous domaines |
| CORE-12 | Workflow | Règles, étapes, approbateurs, seuils, délégations, délais, escalades | Tous domaines |
| CORE-13 | Reporting | KPI, filtres, exports, snapshots, alertes, tableaux de bord | Entrepôt analytique, événements |
| CORE-14 | Audit | Journal immuable/append-only, corrélation, historique des changements et accès | Tous domaines |

Secteurs futurs sur le même socle : commerce/distribution (catalogue, ventes, achats, stock multi-entrepôts, caisse, marges) ; services (contrats, missions, planning, temps, facturation récurrente, rentabilité) ; BTP (appels d'offres, marchés, situations, retenues, sous-traitants, chantier, coûts) ; industrie/production (nomenclatures, ordres de fabrication, matières, qualité, capacité, traçabilité) ; transport/logistique (ordres, expéditions, tournées, documents, suivi, coûts) ; maintenance (équipements, contrats, préventif/curatif, pièces, interventions, SLA). La reprise ajoute : RH/paie détaillée (dossiers, contrats, postes, présences/absences, congés, rémunérations, bulletins, charges sociales, évaluations, formation — paie = développement spécifique réglementaire), stocks/logistique détaillés (seuils d'alerte, transferts, inventaires physiques, valorisation, traçabilité), fiscalité marocaine (TVA, IS, retenues, déclarations, paiements, contrôles — à paramétrer et valider par des professionnels).

### 3.3 Référence ERP-Vision / KASOFT (cadrage, pas copie)

7 domaines publics de référence : tableau de bord, gestion commerciale, achats, stocks, comptabilité, production, maintenance. 9 solutions complémentaires de l'écosystème, **à ne pas considérer comme modules natifs** : OptiBoard (BI), OptiNotif (SMS/WhatsApp/e-mail), OptickFlow (inventaire/traçabilité), OptiEDI (XML déclarations fiscales), OptiBTP, OptiPImmo (promotion immobilière), OptiTrans (transit/douane), OptiCRM, OptiBackup. Une présentation commerciale évoque « 35 modules » (RH/paie, budgets, coûts, marges, multi-société, validations) : information commerciale, pas documentation technique. Règle : reproduire la logique fonctionnelle connue (listes, fiches, états, documents, validations, continuité) avec code et identité propres ; ne pas copier code, textes propriétaires ni écrans non publics ; ne pas prétendre connaître les écrans privés.

Écarts DIAVIFIN vs référence selon la source technique : cycle de vente complet à construire, cycle achats/fournisseurs absent confirmé, stock général multi-entrepôts à ajouter (ORO = stock immobilier), production et GMAO non confirmées, BTP/transit/CRM complet/RH-paie non confirmés, moteur comptable à renforcer jusqu'au posting, fiscalité à finaliser, BI transversale à améliorer, workflow transversal à consolider. Atout existant : axe immobilier ORO + gestion documentaire/financière/de contrôle structurée.

### 3.4 Existant rapporté (à revalider, pas un acquis DIAVICIN)

Socle comptable (comptes, journaux, écritures, lignes, balances, états) ; auxiliaire/commercial (factures, échéances, règlements, allocations, créances) ; trésorerie (banques, relevés, mouvements, chèques, rapprochements, financements) ; fiscalité (obligations, TVA, IS, paiements, contrôles) ; immobilisations ; budgets/contrôle de gestion (analytiques, scénarios, hypothèses, prévisions, écarts) ; reporting/BI (KPI, dashboards, snapshots, groupe) ; risques/gouvernance (contrôles, incidents, mitigation, contrats, conformité) ; gestion immobilière historique (programmes, unités, ventes, paiements) — **séparée** du nouveau module ORO ; collaboration (utilisateurs, sessions, workspaces, adhésions, rôles, versions, politiques lecture/écriture distinctes, journal admin, limitation des tentatives, MFA/TOTP, tâches/missions/événements, workflows par espace) ; coffre documentaire chiffré (AES-256-GCM, SHA-256, métadonnées, journal dépôts/retraits, accès par espace/catégorie, vérification signature réelle + extension, limites de taille, anti-doublon, clés coffre ≠ clés sauvegarde) ; sauvegarde/restauration PostgreSQL chiffrée avec manifeste d'intégrité.

## 4. Parcours et workflows de bout en bout

Chaque étape de processus doit identifier : déclencheur, acteur, données requises, validations, documents, effets financiers, événements, possibilités d'annulation. Les flèches sont des passages de responsabilité.

### 4.1 Cycle foncier et acquisition (7 étapes)

1. Opportunité foncière (localisation, origine, propriétaires présumés, surface, statut, responsable) → 2. dossier documentaire (titres, plans, références cadastrales, mandats, servitudes, pièces) → 3. étude juridique/technique/urbanistique/environnementale (réserves, avis) → 4. faisabilité (constructibilité, surfaces, typologies, coûts, délais, prix, scénario de vente, sensibilité) → 5. décision d'investissement en circuit d'approbation → 6. négociation, promesse, conditions suspensives, acquisition, paiement, transfert de propriété → 7. immobilisations/actifs de projet et coûts initiaux selon règles comptables validées.
Forme visuelle : `OPPORTUNITÉ (source, contact) → PRÉ-ÉTUDE (urbanisme, contraintes) → ÉVALUATION (coûts, rendement) → NÉGOCIATION (offre, conditions) → ACQUISITION (acte, pièces, paiement) → INTÉGRATION (parcelle, compta)`. À conserver : historique propriétaires/actes, références cadastrales, surfaces+unités, servitudes, zonage, autorisations, échéances, coûts engagés, décisions, justificatifs.

### 4.2 Cycle programme et construction (8 étapes)

1. Programme (entité juridique, adresse, foncier, objectifs) → 2. décomposition résidences/bâtiments/cages/niveaux/locaux/lots → 3. plans, descriptifs, surfaces, nomenclatures, versions → 4. budget initial, lots de travaux, marchés, fournisseurs, commandes, engagements → 5. jalons, responsables, risques, avancement, coûts constatés → 6. situations de travaux, réceptions, retenues, pénalités, avenants, factures → 7. comparaison budget initial / révisé / engagé / facturé / payé → 8. réceptions, levées de réserves, mise à disposition commerciale.
Forme visuelle : `PROGRAMME (faisabilité, budget) → CONCEPTION (plans, versions) → CONSULTATION (lots, appels d'offres) → EXÉCUTION (marchés, situations) → CONTRÔLE (qualité, réserves) → LIVRAISON (PV, garanties, clés)`.

### 4.3 Cycle commercialisation / vente / VEFA (11 étapes)

1. Prospect (besoin, budget déclaré, canal, consentements) → 2. association programme + filtrage lots (typologie, surface, prix, disponibilité) → 3. visite, compte rendu, offre, négociation → 4. expression d'intérêt / pré-réservation à expiration paramétrée → 5. contrôle de conflit (un lot ne peut être réservé/vendu simultanément) → 6. dossier acquéreur + pièces obligatoires selon pays/profil → 7. contrat, avenants, conditions, échéancier, pièces de signature → 8. validation échéancier (Σ % = 100 % quand la règle s'applique ; montants, dates, déclencheurs) → 9. appels de fonds, paiements/chèques/effets/séquestres, affectation de chaque encaissement → 10. solde dû, retards, trop-perçus, remboursements, relances → 11. acte, livraison, PV, réserves, clés, garanties, clôture.
Forme visuelle : `PROSPECT → VISITE/OFFRE → RÉSERVATION (lot verrouillé) → CONTRAT → ÉCHÉANCIER (jalons, appels) → ENCAISSEMENT (affectation, solde) → LIVRAISON (PV, clôture)`.

### 4.4 Cycle gestion locative

Propriétaire/immeuble/unité/mandat/règles de facturation → publication, candidature, vérification pièces, approbation → bail, dépôt de garantie, indexation/révision, échéances, clauses → appels loyers/charges, quittances, reçus, relances, régularisations → encaissements partiels, retards, impayés, dépôts, retenues, remboursements → états des lieux, interventions, travaux, factures, refacturation autorisée → relevés propriétaires, états locatifs, soldes, historiques par bien.

### 4.5 Cycle syndic / copropriété

Immeuble, lots, tantièmes, copropriétaires, mandats → règlement de copropriété, budget annuel, clés de répartition versionnés → AG (convocations, résolutions, votes, PV, décisions) → appels de fonds, charges communes, provisions, régularisations, soldes individuels → fournisseurs, contrats d'entretien, incidents, travaux, sinistres, interventions → situation financière, impayés, dépenses engagées, documents consultables.

### 4.6 Processus transversaux

- **Contrôle** : tout document financier validé garde lien pièce source, auteur, approbateurs, règles de calcul, version, date d'effet, événements de comptabilisation. Annulation = trace + contrepassation si nécessaire, jamais effacement d'historique.
- **Chaîne métier → comptabilité** : transaction validée → proposition d'écriture par règle comptable versionnée (société, date comptable, journal, comptes, tiers, taxes, devise, dimensions analytiques, référence source, montant) → validation (équilibre, période ouverte, cohérence comptes, idempotence) → posting distinct et auditable. Préparer ≠ comptabiliser.
- **Cycle financier visuel** : `DOCUMENT SOURCE (facture, contrat) → CONTRÔLES (tiers, taxes, période) → VALIDATION (rôle, seuil, pièces) → ÉCRITURE (journal, débit/crédit) → PAIEMENT (banque, caisse) → RAPPROCHEMENT (écart, clôture)`.
- **Cycle commercial générique** (reprise) : CRM prospect/opportunité → devis → commande → réservation stock → facture → écritures → règlement + rapprochement → reporting (CA, créances, KPI). Documents liés : prospect → client → devis → commande → facture → règlement.
- **Atelier ORO unifié** : `1 OCR multi-pages (extraction, doublons, confiance) → 2 atelier formulaires (recherche, filtres, tri, pagination, actions en lot) → 3 prévisualisation financière (écriture équilibrée, HT/TVA/TTC, séquestre) → 4 validation humaine (rôle, séparation des tâches, idempotence)`. Test local rapporté 5/5, ne couvre pas la production.
- **Moteur financier ORO rapporté** : paiement acquéreur → plan d'écriture ; HT/TVA/TTC ; banque ou séquestre ; déblocage séquestre ; appels VEFA ; rapprochement bancaire ; reporting lots/encaissements/TVA/séquestres. Decimal au centime, comptes CGNC et taux TVA paramétrables par société. **`write_performed:false` : aucune écriture définitive par cette chaîne** — posting, validation, idempotence, annulations, rapprochement à concevoir/tester séparément.
- **Rapprochement bancaire** : import tracé (fichier, compte, période, empreinte), anti-doublon d'import et de transaction, appariement proposé (montant, date, référence, tiers, tolérance paramétrable), rapprochement manuel justifié, séparation des rôles, écarts/frais/rejets/ajustements conservés, rapport + non-rapprochés + validation de clôture. Jamais de statut « rapproché » forcé masquant un écart.
- **Alertes KPI** : cycle `nouvelle → assignée → en cours → résolue → clôturée` (date, destinataire, accusé, commentaire, historique, règle déclenchante). Déclencheurs : seuil, évolution inhabituelle, échéance proche, retard critique, données non fraîches, anomalie qualité, absence de mise à jour, tâche en retard.
- **OCR** : aide à la saisie, jamais autorité de validation (voir §7.3).

### 4.7 Statuts de document financier

`Brouillon` (modifiable, aucun impact définitif) → `Soumis` (horodatage, auteur) → `Approuvé` (workflow) → `Comptabilisé` (grand livre, champs critiques verrouillés) → `Partiellement réglé` (solde par allocations) → `Soldé` (tolérance) ; `Annulé/contrepassé` (trace, effet inversé) ; `Clôturé` (réouverture = permission spécifique). Les états métier passent par transitions autorisées, pas par modification libre d'un champ texte.

### 4.8 Workflows à configurer (moteur central unique recommandé)

Validation budgets et révisions de programme · approbation acquisition foncière et engagements > seuil · commandes, réceptions, factures fournisseurs, paiements · réservations, contrats, remises, commissions, avenants · appels de fonds, remboursements, libérations de séquestre, écritures · clôtures, écritures manuelles, réouvertures de période · escalade (délai dépassé, conflit de rôle, absence d'approbateur) · validations génériques devis/achats/factures/dépenses/opérations sensibles. **Séparation des tâches** : empêcher qu'une même personne crée, approuve et exécute seule une opération financière sensible ; configurable par type et seuil, délégation temporaire tracée.

## 5. Formulaires, écrans et ergonomie

### 5.1 Inventaires rapportés

- **115 formulaires / 1 645 champs** (catalogue existant) : matrice de recette par formulaire exigée — ID stable, module, rôle, champs, validations, source de données, API, erreurs, droits, responsive, clavier, accessibilité, capture, test automatisé, statut, approbateur. Cible : aucun formulaire critique sans propriétaire fonctionnel, règles de validation, test positif, test négatif, contrôle d'autorisation.
- **16 formulaires ORO** : 1 projet immobilier ; 2 lot immobilier ; 3 acquéreur ; 4 réservation et dossier ; 5 échéancier VEFA ; 6 paiement et appel de fonds ; 7 chèque, effet et séquestre ; 8 acte notarié ; 9 titre foncier ; 10 livraison et SAV ; 11 portail acquéreur et consentement ; 12 scan OCR multi-pages ; 13 allocation agence ; 14 expression d'intérêt (EOI) ; 15 commission commerciale ; 16 vitrine publique des lots. Fonctions associées : anti-double-réservation/vente, échéancier Σ=100 %, paiements/restes/trop-perçus, masquage CIN + empreinte, consentements et jetons portail, OCR contrats multi-pages, détection pages dupliquées et champs critiques, validation humaine avant approbation.
- **4 formulaires complémentaires** : budget prévisionnel ; trésorerie prévisionnelle 13 semaines ; inventaire physique ; registre des contrats.
- Écrans DIAVIFIN documentés : centre des formulaires (recherche, filtres, pagination, fiches), matrice unifiée des habilitations, contrôle de reprise des dossiers, équipe/collaborateurs, écrans financiers et dashboards, atelier ORO, gestion immobilière. Formulaires overlay, recherche, tri, pagination, actions groupées rapportés.

### 5.2 Règles de préservation et gabarits

Préservation : inventorier chaque fenêtre avant modification (nom, route, rôle, module, état, captures, formulaire lié, API) ; conserver navigation/classement compris des utilisateurs ; ne supprimer aucune fenêtre sans analyse d'usage, équivalent, migration favoris/liens, validation ; enrichir par onglets/actions contextuelles/filtres/panneaux latéraux plutôt que multiplier les pages ; responsive, clavier, focus, erreurs, confirmation des actions sensibles, états de chargement.

- **Gabarit liste** : titre + fil d'Ariane, périmètre société/établissement, recherche, filtres enregistrables, tri, pagination serveur, colonnes configurables, actions en lot, export contrôlé, accès fiche, état vide, état d'erreur, chargement, droits par action.
- **Gabarit fiche** : identité + statut, onglets, champs obligatoires/dépendants, documents, relations, timeline, tâches, notes internes, audit, actions selon rôle et état, avertissements, liens objets associés.
- **Écrans types par module** (source technique) : dashboard général, dashboard métier, liste des opérations, fiche détaillée, formulaire de création, circuit de validation, documents associés, historique, rapports/exports, paramétrage. Chaque service : son espace, listes, fiches, documents, actions, indicateurs.
- **Visualisations** : accueil direction (tuiles KPI + tendance + alertes, clic → dossiers sources) ; programmes (carte/liste + stock + synthèse financière, filtres société/ville/responsable/statut) ; fiche programme (arborescence programme > bâtiment > étage > lot sans perte de contexte) ; plan de lots (grille par étage, statut + prix, réservation après contrôle serveur) ; trésorerie (prévisionnel vs réalisé semaine/mois + hypothèses) ; commercial (entonnoir + canaux, drill prospect > visite > offre > contrat) ; chantier (courbe S, jalons, budget, physique vs financier) ; locatif (calendrier échéances + matrice impayés → bail/quittance/règlement/relance) ; syndic (budget par poste + tantièmes → clé et calcul individuel) ; GED (chronologie versions + manquants, prévisualiser/valider/signer/télécharger selon droit). Principes : période et périmètre toujours affichés ; prévisionnel/engagé/facturé/payé/comptabilisé distingués ; statut jamais par couleur seule (libellé + icône) ; export contrôlé ; bureau + mobile ; les graphiques ne masquent ni listes ni exceptions.

### 5.3 Exigences formulaire

Validation client (expérience) + serveur (autorité) · brouillon explicite ou autosave contrôlé, pas de perte silencieuse · erreurs localisées, champs concernés, explication de correction · concurrence optimiste (version/ETag) anti-écrasement · pièces : type réel, taille, antivirus/inspection, droits, empreinte · accessibilité : labels, focus, clavier, contraste, zoom, messages accessibles (WCAG 2.2) · historique qui/quoi/quand/avant-après selon sensibilité et conservation.

### 5.4 Fiche de spécification obligatoire par écran (13 rubriques)

Identification (code, module, nom, version, priorité, propriétaire) · objectif (décision/tâche) · profils (rôles, permissions, périmètre) · navigation (menu, parent, liens, retour, recherche) · champs (nom, libellé, type, format, obligatoire, défaut, source, validation) · actions (créer, modifier, valider, rejeter, dupliquer, archiver, exporter, signer) · règles métier (conditions, calculs, seuils, exceptions, transitions) · documents (pièces, formats, taille, version, confidentialité) · données (entités lues/écrites, relations, clés, contraintes, historique) · automatisations (notifications, tâches, échéances, API, différés) · erreurs (messages, reprise, annulation, anti-doublon) · tests (nominal, limites, refus, droits, concurrence, performance, audit) · preuves (capture, résultat, environnement, version, approbateur, date).
Exemple recette réservation : lot commercialisable sélectionnable ; deux utilisateurs simultanés sans réservation active contradictoire ; option expirée libère le lot ; contrat conserve prix/conditions versionnés ; échéancier contrôlé ; paiement affecté et solde recalculé ; annulation avec motif/auteur/date/historique ; non-autorisés sans accès aux pièces privées.

## 6. Champs et modèle de données

### 6.1 Fiche minimale commune à tout objet métier (9 blocs)

| Bloc | Champs | Pourquoi |
|---|---|---|
| Identité | ID unique, code métier, nom/libellé, type, statut, tenant | Recherche, unicité, isolation |
| Responsabilité | Créé par, propriétaire du dossier, équipe, agence, responsable | Affectation, contrôle |
| Temps | Créé le, modifié le, date d'effet, date de fin, échéance | Historique, calculs temporels |
| Organisation | Société, établissement, département, centre de coût | Consolidation, analytique |
| Traçabilité | Source, motif, commentaires, historique des changements | Audit, explication |
| Documents | Type, numéro, version, date, auteur, fichier, confidentialité | Preuve, conformité |
| Validation | Préparé par, validé par, horodatage, statut, motif de rejet | Séparation des tâches |
| Finance | Devise, HT, taxe, TTC, compte, échéance, paiement, solde | Contrôle, rapprochement |
| Technique | Clé externe, synchronisation, erreur, version, idempotence | Intégration fiable |

### 6.2 Fiche programme immobilier (9 groupes)

Identification (code, nom, type d'opération, société porteuse, promoteur, statut, dates prévues/réelles) · localisation (pays, région, ville, adresse, coordonnées, références cadastrales, parcelles) · foncier/juridique (propriétaires, actes, titres, servitudes, hypothèques/charges à contrôler, autorisations, pièces, validités) · structure (bâtiments, blocs, cages, niveaux, lots, dépendances, parkings, communs) · unités (référence, typologie, destination, surfaces détaillées, orientation, étage, plans, prix, disponibilité) · économie (prix de revient cible, foncier, études, travaux, honoraires, frais, commercialisation, marge prévisionnelle) · planning (jalons, dates, dépendances, avancement, retards, responsable) · commercial (grille tarifaire versionnée, remises autorisées, réservation, contrat, acquéreur, commission) · documents (plans, permis, études, contrats, PV, photos, factures, versions, accès).

### 6.3 Pièce financière / facture (6 blocs)

En-tête (type, numéro, date pièce, date comptable, société, fournisseur/client, devise, statut) · lignes (compte, article/service, description, quantité, unité, prix, remise, base taxable, taxe, centre de coût, programme/lot) · échéance (date, conditions, échéancier, mode de règlement) · règlement (compte bancaire/caisse, référence, date valeur, montant, frais, devise, affectation multi-pièces) · comptabilité (journal, comptes, axes analytiques, période, écriture générée, validation, contrepassation) · audit (utilisateur, horodatage, approbateur, motif, empreinte/document lié, historique).

### 6.4 Entités conceptuelles par domaine (13 domaines)

Identité : tenant, workspace, user, membership, role, permission, session, mfa_credential · Organisation : company, establishment, fiscal_year, accounting_period, currency, tax_profile · Tiers : party, person, organization, address, contact, party_role, bank_account · CRM : lead, opportunity, activity, campaign, consent, assignment · Immobilier : land_asset, parcel, owner_interest, title_document, feasibility_study, program, building, floor, property_unit, surface · Commercial : listing, price_list, availability, visit, offer, reservation, sale_contract, contract_version, amendment · VEFA/finance : payment_schedule, milestone, call_for_funds, payment, payment_allocation, instrument, escrow, refund, reconciliation · Chantier : work_package, supplier_contract, purchase_order, progress_statement, change_order, task, milestone, risk, handover · Location : management_mandate, lease, tenant, rent_due, receipt, deposit, charge, owner_statement · Copropriété : condominium, co_owner, ownership_share, general_meeting, resolution, annual_budget, charge_rule, assessment · SAV : delivery, inspection, reservation_item, warranty, service_ticket, intervention · Finance : account, journal, journal_entry, journal_line, invoice, invoice_line, receivable, payable, bank_transaction · Transversal : document, document_version, workflow_instance, approval, event, audit_log, idempotency_key, notification.

Relations structurantes : tenant → sociétés → établissements → utilisateurs/adhésions → rôles/permissions ; programme → bâtiments → niveaux → lots (+ historique statut, documents) ; terrain/parcelle → propriétaires/quotes-parts → titres/servitudes → étude → acquisition → programme ; lot → opportunités/visites/offres → réservation → contrat → échéancier → appels → paiements → allocations → solde ; programme → budget → lots de travaux → marchés/commandes → réceptions/situations → factures → paiements → coûts analytiques ; bien → mandat → bail → échéances → quittances → paiements → relevé propriétaire ; copropriété → lots → tantièmes → budget → règles de répartition → appels → encaissements. Un même objet (client, programme, lot, contrat, facture, paiement) = identifiant stable réutilisé partout, pas de double saisie ni référentiels concurrents.

### 6.5 Modèles SQL rapportés (trois modèles à ne pas confondre)

1. **Pilote** (application principale, collaboration) : 19 tables `pilot_*` citées — users, sessions, workspaces, memberships, versions, records, record_events, record_checkpoints, read_policies, write_policies, mfa_credentials, team_tasks, team_events, admin_events, login_limits, workflow_policies, vault_documents, vault_events, idempotency_keys. Relation : utilisateur → membership → workspace → données, isolation par `workspace_id`, rôles distincts par workspace.
2. **Normalisé** (kit de recette séparé) : 162 tables, 20 schémas — core (sociétés, utilisateurs, organisations, exercices, périodes), accounting, treasury, operations (achats, ventes, stocks, factures, immobilisations), planning, tax, documents, imports, reporting, valuation, sector (dont immobilier), workflow, risk, legal, strategy, reference, configuration (formulaires, modules, paramètres), audit, cloud4, ledger_projection. Relations centrales : société → exercice → période, obligations fiscales ; budget ; journal → écriture → lignes → compte, audit ; facture → lignes/échéances ; compte bancaire → transactions → rapprochement ; programme → unités → vente → paiement. Noms SQL qualifiés par schéma.
3. **ORO** (migration préparée, 15 tables) : oro_projects, oro_lots, oro_buyers, oro_files, oro_vefa_milestones, oro_payments, oro_instruments, oro_deeds, oro_portal_consents, oro_ocr_documents, oro_ocr_pages, oro_ocr_fields, oro_accounting_entries, oro_treasury_movements, oro_reconciliations. `workspace_id`, FK composites intra-tenant, montants `numeric(18,2)`, index d'idempotence, contrainte anti-dossiers ouverts multiples par lot, RLS pour le rôle applicatif, révocation des accès directs publics/anonymes/authentifiés génériques, RLS activée mais **FORCE RLS non appliqué** (étape séparée volontaire).

### 6.6 Dictionnaire KPI : 21 champs obligatoires par indicateur

`kpi_id` (stable, non réutilisé) · `code` (ex. `FIN.AR.CASH_RATE.DUE`) · nom/libellé · domaine/sous-domaine · définition métier (question) · formule canonique (numérateur, dénominateur, agrégations, exclusions) · unité/format (EUR, MAD, %, jours, nombre, m², ratio, indice) · grain · dimensions autorisées · sources logiques (objets/champs, pas seulement une table) · date métier / date système · fréquence/fraîcheur + SLA · règles d'annulation · variantes (si utile) · propriétaire métier · statut de validation · version/date d'effet · sens d'amélioration · droits/classification · lien drill-down · tests de référence. Statuts de maturité KPI : proposé (avertissement, non officiel) → validé métier (test/pilote) → validé finance/conformité → actif → déprécié (masqué, historique) / suspendu (indisponible avec motif). Types : descriptif, ratio, écart, durée, stock à date, flux sur période, prévision, indice, qualité, composite.
Entités BI minimales (14) : kpi_definition, kpi_variant, kpi_source_mapping, kpi_validation, dashboard, dashboard_widget, dashboard_filter, dashboard_share, kpi_target, kpi_alert_rule, kpi_snapshot, analytics_refresh_log, kpi_quality_result, analytics_audit_log.

## 7. Règles métier, d'intégrité, de sécurité et de calcul

### 7.1 Principes de données et contraintes minimales

Identifiants stables, FK explicites, contraintes en base · toute ligne métier porte tenant/espace (+ société juridique si pertinent) · références croisées inter-tenant empêchées (contraintes composites) · montants NUMERIC/DECIMAL + devise explicite, jamais de flottant binaire comptable · dates/heures cohérentes, fuseau d'affichage/échéance défini · soft delete seulement justifié ; documents comptables validés annulés/contrepassés, pas effacés · données personnelles minimisées, masquées, durées de conservation.

| Règle | Contrôle recommandé |
|---|---|
| Unicité lot | `UNIQUE (tenant_id, program_id, lot_code)` ou équivalent |
| Non-double-réservation | Transaction atomique + contrainte/index conditionnel selon états bloquants ; test de concurrence |
| Échéancier VEFA | Σ % = 100 % si requis ; Σ montants cohérente avec la base contractuelle |
| Affectation paiement | Σ affectée ≤ montant disponible, sauf trop-perçu explicite |
| Équilibre comptable | Σ débit = Σ crédit avant validation/posting |
| Idempotence | Clé unique par tenant + opération + requête logique ; résultat stable en retry (paiement, import, réservation, posting) |
| Référence croisée | FK composites / contrôles DB anti-lien inter-tenant |
| Historique contrat | Versions et avenants immuables après signature, dates d'effet conservées |
| Clôture période | Écritures sur période clôturée bloquées ou sous autorisation exceptionnelle contrôlée |
| Suppression | Interdite physiquement pour tout objet référencé par un document validé |

Contrôles financiers obligatoires : équilibre, période, idempotence, affectation, traçabilité document source, séparation créateur/approbateur/comptabilisateur selon seuil/risque, écarts bancaires expliqués. Localisation : moteur comptable générique séparé du pack pays (plan de comptes, taxes, déclarations, formats, documents, calendrier) ; règles Maroc/MAD/TVA/IS/CGNC évoquées mais à n'activer qu'après confirmation du pays et validation d'un expert local ; ne rien coder en dur avant validation.

### 7.2 Sécurité SaaS multi-tenant

Isolation appliquée dans l'API **et** la base ; le tenant/workspace n'est jamais accepté aveuglément du navigateur (déterminé depuis identité + adhésions). RLS sur chaque table exposée, politiques testées SELECT/INSERT/UPDATE/DELETE ; rôle runtime dédié à privilèges minimaux ne contournant pas RLS ; tests négatifs tenant A/B pour chaque table, vue, fonction, endpoint ; FK composites ; vérifier vues, fonctions SECURITY DEFINER, exports, jobs, fichiers, caches.
Contrôles minimaux : authentification (politique mot de passe, MFA administrateurs + opérations à risque, récupération sûre, hash serveur, limitation des tentatives) · sessions (expiration, révocation, rotation, cookies sécurisés) · autorisations deny-by-default RBAC/ABAC · secrets en gestionnaire, rotation, aucun secret dans Git/logs/client · API (validation stricte, rate limit, contrôle d'origine, pagination bornée, erreurs non bavardes, CSP stricte rapportée, en-têtes de sécurité) · documents (chiffrement transit + repos, MIME réel, antivirus, taille, droits, liens expirables signés, pas d'URL publique permanente pour pièces sensibles) · audit (opérations sensibles, accès admin, exports, changements de permission) · sauvegarde chiffrée, rétention, clés séparées, restaurations testées · vulnérabilités (SAST, dépendances, secret scanning, DAST ciblé, revue, plan de correction) · incident (runbook, responsable, classification, notification, preuves, retour d'expérience).
Journaux à tracer : connexions/échecs, CRUD logique, consultation/export sensible, changements de droits, validation/rejet, signature, génération d'écriture, paiement/remboursement, import/export, accès support, configuration, incidents d'intégration. Logs structurés (correlation_id, tenant pseudonymisé, user interne, module, action, durée, résultat), jamais mot de passe/token/document brut/identifiant sensible complet. Référentiels : OWASP ASVS 5.0, PostgreSQL/Supabase RLS, NIST SSDF, WCAG 2.2. Données personnelles (identité, contrats, coordonnées, finances, propriété) : base légale, finalité, minimisation, conservation, droits, demandes, par juridiction — analyse juridique locale requise.

### 7.3 GED et OCR

GED : classement tenant/société/programme/lot/tiers/contrat/dossier/type ; versionnage, auteur, date, origine, statut de validation, empreinte, journal d'accès ; type réel, taille, extension, doublons, conservation ; chiffrement + clés distinctes, rotation/révocation ; liens temporaires signés ; export/archivage/suppression contrôlée, preuve de restitution à la résiliation, pas de données captives chez un tiers.
OCR multi-pages : chaque champ extrait conserve document source, page, zone, valeur brute, valeur normalisée, score de confiance, moteur/version, corrections humaines, statut. Détecter pages manquantes/dupliquées, rotation, qualité insuffisante, documents incomplets ; champs critiques (identité, n° de titre, référence contrat, montants, dates, lots) mis en évidence ; validation humaine obligatoire pour champs sensibles ou sous le seuil de confiance ; corrections tracées, source jamais écrasée silencieusement ; file, retries, erreurs, quarantaine, reprise manuelle. Jamais d'écriture comptable automatique sur OCR non validé.

### 7.4 Règles de calcul KPI (10 règles du CDC)

1. Séparer les états financiers : vente signée ≠ produit comptabilisé ≠ facture ≠ somme appelée ≠ encaissement ≠ solde bancaire, KPI distincts, jamais agrégés sous un libellé générique. 2. Flux (période) ≠ stock (date d'arrêté). 3. Date métier explicite par KPI (signature, facture, échéance, paiement, comptabilisation, livraison, avancement) + date système pour audit. 4. Tout taux affiche numérateur, dénominateur, périmètre, exclusions ; dénominateur nul → « N/A », pas 0 %. 5. Annulations/contrepassations corrigent avec trace ; paiements partiels selon affectation ; avoirs rattachés à la facture/poste. 6. Snapshots de clôture et versions de budget conservés ; correction tardive signalée, ancienne valeur gardée. 7. KPI proches conservés si population/date/finalité/formule diffère (variantes explicites, codes séparés, parent commun éventuel) — décision utilisateur : bibliothèque exhaustive, l'utilisateur choisit. 8. Comparaisons homogènes uniquement (périodes, devises, statuts, populations) ; conversion multi-devise documentée (règle + date du taux). 9. Précision native, arrondi à l'affichage seulement. 10. Données manquantes signalées (compteur « non classé / non calculable »), jamais exclues silencieusement ; zéro ne masque jamais une absence de données (états explicites : calculé, partiel, vide, source indisponible, trop ancien, suspendu, accès refusé, erreur).
Famille encaissement (exemple de variantes) : VEFA exigibles, loyers exigibles, factures clients échues nettes d'avoirs, appels copropriété, lignes bancaires rapprochées — cinq questions différentes, cinq codes.

## 8. KPI, tableaux de bord et pilotage

### 8.1 Catalogue : 192 KPI/variantes annoncés, 15 domaines

Formules = propositions à valider ; activation selon données réelles, règles validées, droits du tenant. Liste des indicateurs nommés par domaine (extraction du catalogue, variantes incluses) :

- **7.1 Direction générale (12)** : valeur du portefeuille, ventes signées, CA comptabilisé, marge brute, marge prévisionnelle, trésorerie disponible, créances échues, santé des programmes (score composite explicable), jalons à l'heure, risques ouverts (probabilité × impact), décisions en attente, indice de qualité des données.
- **7.2 Foncier/acquisitions/études (13)** : pistes foncières, conversion des pistes, surface brute, surface exploitable, coût d'acquisition, coût foncier/m², complétude due diligence, couverture documentaire de propriété, servitudes recensées, conformité urbanistique, durée d'étude, ratio de faisabilité, cycle d'acquisition.
- **7.3 Programmes/bâtiments/lots (16)** : lots totaux, commercialisables, disponibles, réservés, vendus, livrés, taux de commercialisation, vitesse d'absorption, prix moyen/m², CA potentiel du stock, ancienneté du stock, remise commerciale moyenne, surface commercialisable, écart budget révisé/initial, rentabilité prévisionnelle, préparation à la livraison.
- **7.4 Études/conception/autorisations (7)** : approbation documentaire, demandes de modification, taux de reprise de conception, état des autorisations, délai d'obtention, écart de jalons conception, écart budget études.
- **7.5 Travaux/chantiers (23)** : avancement physique, jalons à l'heure, écart de planning (SV = EV − PV), SPI = EV/PV, CPI = EV/AC, EV, PV, AC, EAC (AC + ETC ou BAC/CPI, hypothèse affichée), ETC, BAC, écart coût CV = EV − AC, engagements travaux, engagé non facturé, coûts facturés, coûts payés, consommation du budget (variante engagé ou réel explicite), performance sous-traitant, densité de non-conformités, actions sécurité en retard, retard météo, productivité chantier, prévision de trésorerie chantier.
- **7.6 Achats/fournisseurs/stocks (12)** : cycle de demande d'achat, valeur des commandes, économies achats, livraisons fournisseur à l'heure, qualité fournisseur, taux de rapprochement commande-facture, valeur du stock, rotation, couverture (jours), ruptures, écart d'inventaire, stock dormant (seuil N jours paramétrable).
- **7.7 CRM/marketing/commercialisation (14)** : prospects créés, qualifiés, conversion prospect, délai de première réponse, visites réalisées, taux de présence, taux d'offres, conversion en réservation, coût par prospect, coût d'acquisition par vente, valeur du pipeline (pondérée par probabilité versionnée), durée du cycle de vente, taux d'annulation commerciale, commissions dues.
- **7.8 Contrats/ventes/VEFA (~15)** : valeur des contrats signés, valeur moyenne d'une vente, délai réservation-signature, avenants, échéances VEFA planifiées, exigibles, encaissements VEFA, taux d'encaissement VEFA, arriérés, ancienneté des impayés, taux d'échéances en défaut, respect des échéanciers, ventes annulées (valeur), solde à encaisser avant livraison.
- **7.9 Livraison/garanties/SAV (~10)** : lots à livrer, livraisons à l'heure, retard de livraison, réserves à la livraison, dossiers SAV ouverts, délai moyen de résolution, respect des délais SAV, taux de réouverture, garanties proches d'échéance, coût SAV par lot livré.
- **7.10 Gestion locative/patrimoine (~19)** : occupation physique, occupation économique, vacance (taux + jours), baux actifs, baux à échéance, renouvellement, loyers appelés/encaissés, taux d'encaissement des loyers, impayés + ancienneté, révisions à traiter + impact, dépôts détenus, charges récupérables, NOI, dépenses par unité, interventions de maintenance ouvertes, coût de maintenance.
- **7.11 Syndic/copropriété (12)** : budget voté, appels émis, encaissements, taux d'encaissement, impayés, dépenses engagées/payées, trésorerie de copropriété, écart budgétaire, résolutions d'AG en attente, contrats à renouveler, complétude de répartition.
- **7.12 Comptabilité/trésorerie/finance (~18)** : créances clients ouvertes, dettes fournisseurs ouvertes, DSO, DPO, flux de trésorerie, prévision de trésorerie, taux de rapprochement bancaire, lignes bancaires non rapprochées, écart budget/réel, budget engagé, résultat brut de gestion, marge opérationnelle, rentabilité par programme, taxes à échéance, retard de paiement, avancement de clôture, équilibre des écritures, écart ventes signées / CA reconnu.
- **7.13 RH/productivité, extension (6)** : effectif, taux d'absence, heures de formation, charge de travail, productivité opérationnelle, tâches en retard.
- **7.14 GED/workflow/conformité/qualité (9)** : délai d'approbation, documents arrivant à échéance, pièces obligatoires manquantes, respect SLA workflow, file d'attente workflow, exceptions d'accès, complétude des données, taux de doublons, fraîcheur des données.
- **7.15 Marketing/canaux/expérience client (6)** : dépenses marketing, ROI, part des prospects par canal, taux de réclamation, satisfaction client, résolution au premier contact.

Le V4 (§21) retient 15 indicateurs de pilotage à définition à figer (transformation, délai de conversion, commercialisation, prix moyen/m², encaissements vs appels, impayés + ancienneté, trésorerie prévisionnelle, marge programme, écart budget chantier, réserves ouvertes, occupation, recouvrement charges syndic, dossiers complets, échec jobs, incidents d'autorisation) — sous-ensemble du catalogue CDC. L'annexe recherche ajoute par dashboard : direction (performance, trésorerie/risque dont échéancier 13 semaines, portefeuille, exécution/alertes ; pas de score global opaque), programme/foncier, chantier (EVM), commercial/VEFA (entonnoir complet), locatif (occupation physique vs économique, délai de relocation en médiane/distribution), syndic, finance/contrôle de gestion. Références : Odoo Property, Yardi (Asset IQ, Voyager, Lease Manager, Orion BI, NOI, IRR/multiples en bibliographie), AppFolio, Oracle Primavera (baseline, SPI/CPI/TCPI), Bach et al. 2023, Yigitbasioglu & Velcu 2012, étude BI/charge cognitive 2024. Enseignement : hiérarchie, vues par tâche, drill-down, maîtrise de la surcharge ; relier activité, finance, risques, actions — pas seulement CA ou occupation.

### 8.2 Architecture de reporting et constructeur

4 niveaux : L0 direction, L1 métier, L2 analyse (segmentation), L3 dossier/transaction. Une carte KPI ouvre la vue qui explique son résultat (les 7 lots concernés, pas une page générique). Dashboards personnels/équipe/service/tenant ; la visibilité d'un dashboard ne donne jamais plus de droits sur les données.
Inclus : référentiel, variantes, métadonnées, recherche/favoris, constructeur, widgets, filtres, drill-down, comparaison, objectifs, seuils, alertes, exports, snapshots, historique, permissions, journalisation, qualité/fraîcheur, API de lecture contrôlée. **Non inclus** première livraison : prévision IA autonome, benchmarking externe automatique, planification de projets complète, remplacement du grand livre, correction automatique des données, accès libre aux tables de production.
Bibliothèque : recherche plein texte, filtres domaine/statut/unité/maturité/disponibilité des données/rôle/favoris ; ajout par glisser-déposer ou bouton, variantes/définition/formule/limites/sources présentées avant ajout, KPI proches recommandés sans bloquer leur coexistence. Widgets (13) : carte KPI, courbe, barres H/V, barres empilées, tableau, jauge, histogramme, entonnoir, heatmap, nuage de points, calendrier/échéancier, Gantt simplifié, carte géographique (données + consentement). Paramétrage widget : titre, KPI, variante, agrégation, période, dimensions, filtres, tri, format, unité, seuils, objectif, comparaison, tendance, drill-down, partage. Grille responsive, duplication, groupes, onglets, modèles, autosave + version précédente. Modèles de départ (8) : Direction, Programme, Chantier, Commercialisation/VEFA, Gestion locative, Syndic, Finance, Qualité des données — points de départ modifiables. KPI personnalisés : arithmétique sur KPI validés, ratios, filtres/dimensions autorisés, **pas de SQL arbitraire** ; personnel → partagé → validation pour devenir standard tenant.
Filtres (11 familles) : période (+ comparaison N-1/précédente/budget), date d'arrêté (obligatoire pour les stocks), société/entité, programme/bâtiment/lot, agence/équipe/responsable, client/fournisseur/copropriété, statut (annulés/archivés/brouillons explicites), devise (transaction vs restitution), nature/catégorie, canal/campagne, typologie/surface. Propagation globale + filtres locaux signalés, filtres effectifs affichés. Drill-down (agrégation) vs drill-through (objets sources), permissions réappliquées, pagination. Action « Comprendre ce chiffre » : définition, formule lisible, numérateur/dénominateur, période, filtres, sources, fraîcheur, version, exclusions, anomalies, objets sources. Objectifs/seuils versionnés par KPI/période/périmètre/propriétaire, configurables par tenant et programme, couleur jamais seule. Scénarios prudent/central/optimiste avec hypothèses et incertitude, pas de prédiction opaque. Benchmarks internes d'abord ; externes seulement si source/date/méthodologie/représentativité/droits documentés.
Exports CSV/XLSX/PDF/image/API sécurisée, avec date d'extraction, tenant, utilisateur, filtres, période, devise, version KPI, limitations ; mêmes permissions que l'écran ; rapports planifiés quotidien/hebdo/mensuel, droits revérifiés à la génération ; liens authentifiés, révocables, temporaires, journalisés ; snapshot de clôture figé, retraitements signalés.
Technique BI : couche de lecture analytique au-dessus du transactionnel, n'écrit jamais dans les journaux/objets métier ; intégration événementielle/incrémentale tracée (événement, dates source/ingestion, tenant, clé métier, version, statut) ; modèle dimensionnel (faits ventes/encaissements/échéances/coûts/avancement/occupation/interventions ; dimensions temps/tenant/société/programme/bâtiment/lot/tiers/fournisseur/équipe/statut) ; couche sémantique centrale, pas de requêtes libres sur la production ; pré-agrégats + cache invalidé sur événements correctifs, fraîcheur réelle affichée ; tout est tenant-aware, filtre tenant imposé serveur ; raccordement à l'existant après inventaire, pas de réécriture sans audit.
Qualité : exactitude (dashboard = détail = sous-livre, même périmètre), complétude, unicité/anti-doublon, temporalité, annulation/correction, rapprochement financier, fraîcheur visible, indisponibilité explicite, sécurité homogène, performance, explicabilité ; auto-indicateurs du référentiel (KPI actifs/proposés/suspendus/dépréciés, propriétaires, sources cartographiées, tests, sans données/en retard/en échec, dashboards sur KPI déprécié, personnalisés en attente).
NFR cibles à confirmer : dashboard standard P95 ≤ 3 s, requête lourde P95 ≤ 8 s, pagination serveur, disponibilité contractuelle, actualisation par famille (événementielle/horaire/quotidienne/clôture), responsive bureau/tablette + mobile consultation/alertes, accessibilité, i18n (date/nombre/devise/langue/fuseau/calendriers ; FR/EN/AR + RTL rapportés dans l'existant), scalabilité et quotas par tenant, observabilité, sauvegarde des définitions/dashboards/snapshots, réversibilité par export structuré.

## 9. Architecture technique, intégrations, migration

### 9.1 Existant rapporté vs cible antérieure vs décision

- **Existant rapporté** : monolithe modulaire Python/FastAPI, interface HTML/CSS/JS externalisée (PWA, FR/EN/AR, RTL), point d'entrée serverless, PostgreSQL principal (modèle pilote), PostgreSQL de recette distinct (kit normalisé), adaptateur de miroir de fichiers chiffrés optionnel désactivé par défaut, SQLite local cité, idempotence durable, conflits HTTP 409, séparation des tâches, CSP stricte, journal JSON expurgé. Modules backend cités : serveur/point d'entrée, collaboration, centre et atelier de formulaires, module/écrans/atelier/finance/idempotence ORO, coffre documentaire, adaptateur stockage, idempotence durable, runtime base de données. Répertoires : api, backend (+ infrastructure), frontend (+ pages), database/migrations, kit recette, integrations, tests, tools, docs.
- **Cible antérieure proposée (reprise)** : Next.js/React/TypeScript, NestJS, PostgreSQL, Redis + BullMQ, stockage S3 compatible, OIDC, Docker, CI/CD GitHub Actions, Prisma ou Drizzle, monorepo (apps web/api/worker/admin ; packages ui/types/schemas/config/permissions/utils ; database ; docs ; infrastructure ; tests) et modules backend par domaine (auth, tenants, users, permissions, companies, crm, sales, purchases, inventory, accounting, treasury, taxation, hr, projects, real-estate, documents, workflows, notifications, reporting, audit), chaque module en controllers/services/repositories/entities/dto/validators/events/tests.
- **Décision V4** : aucune migration technologique avant audit comparatif (maintenabilité, compétences, tests, performance, intégrations, coût, sécurité, accessibilité, risque de régression). Options : A stabiliser l'existant ; B migration progressive ; C réécriture (coût élevé, régression, reprise des 115 formulaires). Modularité : domaines à contrats explicites, pas d'accès direct aux tables internes d'autres domaines, identité/autorisation/audit/idempotence/documents/workflow/événements centralisés, transactions locales cohérentes + compensations multi-domaines, pas de microservices par anticipation.
- **Services et rôles (relations)** : dépôt Git = source et historique ; hébergeur = déploiement/exécution + variables sensibles + protection d'accès ; PostgreSQL principal = données pilote, utilisateurs, workspaces, RLS ; PostgreSQL de recette = modèle normalisé séparé, **connexion et exécution SQL non confirmées** dans la source ; miroir fichiers = copie chiffrée optionnelle, **connexion non confirmée**, désactivé par défaut, la base reste source de vérité des métadonnées, ce n'est pas une sauvegarde de base. Aucune synchronisation automatique entre les deux bases. RLS pilote phase 1 documentée appliquée (19 tables, isolation A/B testée) ; connexion runtime avec le rôle applicatif dédié et FORCE RLS final restant à prouver.
- **Environnements** : local (synthétique), CI (fixtures, aucun secret de production), staging (anonymisé, contrôles proches production), production (accès restreint, monitoring, sauvegardes, rollback, approbation). Mélange d'environnements = risque majeur.

### 9.2 API, intégrations, asynchrone, observabilité

API versionnée, schémas entrée/sortie, pagination/filtres/tri, codes d'erreur documentés, validation serveur de chaque champ/rôle/tenant/transition/règle, `Idempotency-Key` (paiement, import, réservation, posting), concurrence optimiste version/ETag, OpenAPI versionné avec exemples et permissions.
Intégrations à prévoir : banques (relevés, paiements, rapprochement), signature électronique, OCR, stockage fichiers, e-mail/SMS (notifications, OTP ; consentement, modèles, délivrabilité, journal — WhatsApp cité côté référence), cartographie/GIS (précision, licences, provenance, confidentialité), BIM/IFC (mapping d'identifiants, versions). Reprise/source technique ajoutent : e-commerce, plateformes fiscales, partenaires, connecteurs type Sage, API partenaires.
Jobs asynchrones (OCR, imports, génération documentaire, notifications, reporting, synchronisations) : identifiant, statut, tentatives, retry, dead-letter, idempotence, reprise contrôlée ; worker OCR permanent restant à finaliser. Observabilité : logs structurés, métriques (erreurs, latence, files, jobs échoués, connexions DB, succès OCR, rejets financiers), alertes (isolation, sauvegarde, worker, saturation, paiement).

### 9.3 Migration, qualité des données, réversibilité

Audit avant migration : figer commit/branches/releases/environnements ; exporter les schémas physiques des deux bases (tables, colonnes, index, contraintes, vues, fonctions, triggers, grants, RLS) ; comparer modèle de référence / migrations / bases déployées ; doublons, colonnes legacy, tables orphelines, migrations non idempotentes ; sources de vérité et variables par environnement ; matrice table par table (attendu/présent/absent/différent/propriétaire/dépendances/risque).
Plan : mapping source/cible, transformations, défauts, rejets ; sauvegarde vérifiée + restauration préalable séparée ; dry-run (comptages, sommes de contrôle, échantillons) ; fenêtre, gel éventuel, migration, validation, rollback ; réconciliation enregistrements/soldes/relations/pièces/empreintes ; acceptation signée métier + technique. Réversibilité : export complet documenté, documents récupérables, dictionnaire, contrats API, clés et déchiffrement sous contrôle, résiliation tenant.

## 10. Priorités, lots et backlog

### 10.1 Roadmap V4 — lots L0 à L8

| Lot | Périmètre | Porte de sortie |
|---|---|---|
| L0 Audit & sécurisation | Inventaire dépôt, écrans, formulaires, bases, migrations, secrets, RLS, tests, déploiements | Matrice de l'existant, registre des écarts, décision stack, NO-GO maintenu ou levé sur preuves |
| L1 Socle immobilier pilote | Programme, bâtiments, étages, lots, tiers, CRM, disponibilités, réservation | Parcours programme-lot-prospect-réservation accepté |
| L2 Vente et VEFA | Dossiers acquéreurs, contrats, échéanciers, appels, paiements, allocations, impayés | Cycle vente-encaissement accepté et auditable |
| L3 Finance intégrée | Factures, auxiliaires, comptabilité, trésorerie, rapprochement, analytique programme | Écritures validées/équilibrées, rapprochements testés |
| L4 Chantier et achats | Fournisseurs, commandes, réceptions, marchés, situations, budget, avancement | Engagements et coûts par programme fiables |
| L5 Livraison et SAV | PV, réserves, garanties, tickets, clôture | Dossier de livraison complet et traçable |
| L6 Location et syndic | Baux, loyers, charges, quittances, copropriété, AG, appels | Parcours locatif et copropriété validés par pilote |
| L7 SaaS et portails | Administration SaaS, plans, portails externes, notifications, intégrations | Contrôle d'accès externe, support, exploitation |
| L8 Secteurs suivants | Commerce, services, BTP, industrie, transport, maintenance | Extensions activables sans refonte du noyau |

Priorités V4 : **P0** audit, sécurité, référentiels, programme/lot, réservation, contrat, échéancier, paiement, preuve comptable, audit. **P1** achats/chantiers, livraison/SAV, reporting avancé, portails. **P2** location/syndic complets, BIM/GIS, IA d'assistance, secteurs supplémentaires. Ordre exact à confirmer par le client pilote et les dépendances.
**Ne pas faire** : réécriture pour une stack plus récente ; tous les secteurs en parallèle ; confondre nombre de tables et couverture métier ; écritures automatiques sur OCR non validé ; déclarer la production prête sur tests locaux ou déploiement seul ; copier les « 35 modules » de la référence sans hiérarchie ; multiplier les modules avant de sécuriser les écritures en base.

### 10.2 Backlog DIAV-* (19 items : 13 P0, 5 P1, 1 P2)

P0 : AUD-001 inventorier dépôt/commit (snapshot, branches, tags, non-commités) ; AUD-002 comparer schémas des deux bases (matrice tables/colonnes/FK/index/RLS/vues/fonctions) ; SEC-001 prouver l'isolation tenant (tests +/− CRUD par table exposée) ; IMM-001 fiche programme (identité, localisation, société, foncier, statut, documents, audit, par rôle) ; IMM-002 bâtiments/niveaux/lots (arborescence, code unique, surfaces typées, historique) ; IMM-003 anti-double-réservation concurrente ; IMM-004 dossier acquéreur (pièces, consentements, contacts, statut, droits) ; IMM-005 échéancier VEFA (total/montants contrôlés, avenant, version initiale) ; IMM-006 paiement et allocation (idempotence, disponible, trop-perçu, solde) ; FIN-001 valider proposition d'écriture (équilibre, période, comptes, source) ; FIN-002 posting contrôlé (atomique, idempotent, journalisé, contrepassable, double validation si seuil) ; UX-001 recetter les formulaires (fiche de test, capture, statut signé par formulaire critique) ; OPS-001 restaurer une sauvegarde (base + documents, environnement isolé, réconcilié).
P1 : IMM-007 marchés et situations chantier (engagé/facturé/payé/retenues/écarts) ; IMM-008 livraison et réserves ; IMM-009 gestion locative ; IMM-010 syndic/copropriété ; BI-001 dashboard immobilier (définition/source/filtre/fraîcheur/test par KPI). P2 : PLT-001 administration SaaS isolée du tenant client.

### 10.3 Autres priorisations des sources (à articuler, voir contradictions)

- **Versions reprise** : V0 architecture/infrastructure/sécurité/auth → V1 CRM/immobilier/réservations/contrats/encaissements (premier pilote réellement utilisable) → V1.5 ventes/achats/fournisseurs/documents → V2 stocks/trésorerie/comptabilité → V3 RH/paie/projets/workflows avancés → V4 BI/automatisation/intégrations/API partenaires.
- **Grille source technique** : P0 référentiel tiers, achats, ventes/facturation, comptabilité intégrée, stocks, workflow transversal, multi-sociétés/intercompany/consolidation/éliminations ; P1 CRM complet, RH, projets, production/MRP, maintenance, BI, portails ; P2 IA métier, API/intégrations. Ordre recommandé ensuite : 1 cœur commercial/opérationnel (clients/fournisseurs, catalogue, devis/commandes/livraisons, factures/avoirs/règlements, commandes fournisseurs/réceptions, entrepôts/mouvements/inventaires — plus grand écart) → 2 moteur comptable (écritures auto ventes/achats, journaux/grand livre/balance/auxiliaires, rapprochement, lettrage, clôtures, TVA/IS/états marocains) → 3 sectoriel (production, maintenance, BTP, immobilier ORO relié à la compta, transit) → 4 transversal (CRM, RH/paie, workflows, notifications multicanales, BI multidimensionnelle, API/connecteurs) → 5 industrialisation (multi-société isolé, droits détaillés, sauvegarde/restauration automatisées, audit complet, mobile/hors ligne, tests d'intégration, supervision). Flux fondamental : `Achats → Stocks → Ventes → Facturation → Comptabilité → Trésorerie → Reporting`, puis spécialisations sur ce socle.
- **Améliorations techniques prioritaires (10)** : moteur workflow centralisé ; moteur comptable événementiel ; référentiel unique ; bus d'événements/intégrations ; RBAC+ABAC granulaire ; audit complet ; erreurs/reprise (files, retries, idempotence, rapprochement) ; tests E2E processus ; observabilité ; UX unifiée (raccourcis, recherche globale, notifications, mobile).
- **Lots KPI A→F** : A fondations (sources, dimensions, sécurité, dictionnaire, versions, moteur, tests) → B dashboards fondamentaux (constructeur, filtres, modèles Direction/Programme/Finance, drill-down) → C immobilier commercial → D travaux/coûts (baseline, EV/PV/AC, SPI/CPI, EAC) → E patrimoine (locatif + syndic) → F pilotage avancé (objectifs, alertes, snapshots, scénarios, prévisions, benchmarks internes, rapports planifiés). P0 dictionnaire/définitions/versions/rôles/isolation/filtres/KPI de base/drill-down/fraîcheur/tests de rapprochement ; P1 catalogue étendu/constructeur/modèles/comparaisons/objectifs/exports/alertes simples ; P2 personnalisés partagés/scénarios/prévisions/benchmarks/cohortes/alertes intelligentes.
- **Backlog BI-* (12)** : P0 parcourir/rechercher les KPI, lire définition/formule/sources/limites, distinguer variantes, ouvrir le détail source, partager sans élargir les droits, voir erreurs qualité/fraîcheur ; P1 créer/modifier/dupliquer/supprimer dashboards, widgets/dimensions/filtres/périodes, objectif/seuil, export contextualisé ; P2 snapshot historique validé, KPI personnalisé contrôlé.

## 11. Qualité, recette, risques et portes de production

**Pyramide de tests** : unitaires (TVA, échéancier, commissions, prorata, arrondis, transitions) ; intégration API/base/workflow/document ; E2E parcours complet ; sécurité/isolation ; accessibilité (clavier, focus, contraste, libellés, erreurs, zoom) ; performance (listes, recherche, exports, OCR, dashboards) ; restauration réelle.
**10 scénarios de recette immobilière** : programme 2 bâtiments/étages/lots (unicité, surfaces) ; double réservation concurrente bloquée ; contrat + échéancier (total, dates, arrondis, avenants) ; paiements partiels successifs (allocation, solde, reçu) ; import relevé + rapprochement + écart ; écriture équilibrée + approbation avant posting ; annulation validée (trace, contrepassation, historique) ; livraison avec réserves (clôture interdite avant levée) ; utilisateur autre tenant sur écrans/API/exports/documents/workers ; restauration base + documents contrôlée.
**Critères de sortie** : zéro défaut bloquant sécurité/isolation ; zéro écart financier inexpliqué ; E2E critiques verts en recette ; migrations reproductibles/réversibles ; formulaires critiques validés visuellement et fonctionnellement ; sauvegardes/restaurations prouvées ; guides et procédures disponibles ; recette signée propriétaire produit + métier.
**Recette KPI** : 18 UAT (recherche, variantes proches, dashboard réorganisable, filtre global, clic KPI → sources, comparaisons, période vide = N/A, paiement partiel, avoir/annulation, correction après snapshot, non-autorisé sans fuite, fraîcheur insuffisante, dashboard partagé, volume/performance, KPI financier rapproché, SPI/CPI vérifiables, occupation avec exclusions, exports contextualisés) et 6 exigences SEC vérifiables (isolation tenant, accès par ligne, contrôle d'export, partage sans élargissement, audit, sécurité des formules).
**Portes bloquantes rapportées (10–11)** : rôles réels et permissions lecture/écriture finalisés ; MFA administrateurs + comptes de secours enrôlés ; connexion runtime rôle applicatif dédié + RLS vérifiée (FORCE final) ; migrations ORO appliquées après sauvegarde/revue, 15 tables vérifiées ; isolation tenant A/B sur ORO ; worker OCR permanent + contrôles humains ; transfert/lecture/restauration du miroir fichiers si activé ; restauration PostgreSQL réelle sur projet séparé ; recette visuelle des 115 formulaires + accessibilité ; CI verte + preuves finales ; politiques de lecture/écriture finalisées.
**Risques (10)** : confusion modèle SQL / base installée ; mélange d'environnements ; RLS incomplète (fuite inter-tenant) ; écritures comptables prématurées ; double réservation ; OCR erroné ; dépendance cloud/réversibilité ; réécriture prématurée ; localisation juridique non confirmée ; périmètre trop large. Retours utilisateurs cités : ERP lourds si processus mal intégrés, formation insuffisante, rapports financiers mal conçus.
**Registre de preuves PR-001→010** : version source (commit/branche/tag/date/hash) ; base principale (schéma, policies, grants, rôle runtime) ; base de recette (connexion, schéma, logs migrations — non confirmé) ; ORO (migration, tables, contraintes, RLS, tests) ; OCR (worker, files, erreurs, métriques) ; miroir fichiers (connexion, transfert chiffré, restauration — non confirmé) ; sauvegarde (restauration chronométrée réconciliée) ; formulaires (matrice 115/1 645 + recette) ; sécurité (ASVS ciblé, tests d'intrusion autorisés, corrections) ; production (CI verte, recette signée, runbooks, go/no-go — NO-GO source).
**Gouvernance documentaire** : structure `docs/` en 12 dossiers (00 gouvernance → 11 modules sectoriels) à adapter au dépôt réel ; ADR pour toute décision structurante (contexte, options, critères, décision, conséquences, risques, date, auteur, réexamen) — obligatoires pour stack, stockage, multi-tenant, comptabilisation, localisation. Ready : besoin, acteur, nominal, exceptions, règles, champs, permissions, états, API, données, dépendances, critères. Done : code revu, tests requis verts, sécurité vérifiée, documentation à jour, migration testée, logs/metrics, recette signée, rollback documenté. Livrables professionnels (reprise) : cahier des charges, spécifications, architecture, modèle de données, API/OpenAPI, design system, backlog, plan de tests, documentation sécurité, guides utilisateur/administrateur, déploiement/exploitation. Référentiel de complétude en 10 domaines : métier, données, interface, finance, juridique, sécurité, technique, qualité, exploitation (support, SLA, PRA/PCA, rollback), pilotage.

## 12. Contradictions, tensions et décisions ouvertes

À trancher avant spécification finale de DIAVICIN ; les sources ne les résolvent pas, la compilation V5 le dit explicitement.

1. **Place de l'immobilier** : « premier secteur pilote / spécialisation de A à Z » (V4) vs « extension parmi d'autres, pas le cœur » (recentrage ERP-Vision dans la reprise) vs « ne pas l'intégrer en V1 » (option soumise, non tranchée). Arbitrage V4 : immobilier prioritaire maintenant, socle indépendant — mais la question de fidélité posée à l'utilisateur (maximale vs avec améliorations ; place de l'immobilier) reste sans réponse dans les sources.
2. **Fidélité ERP-Vision vs améliorations** : phase 1 reconstitution fidèle (7 domaines) puis phase 2 améliorations brainstormées séparées (CRM avancé, BTP, RH/paie, BI, workflows avancés, IA documentaire) — alors que le V4/CDC KPI intègrent déjà BI avancée, CRM immobilier, chantier, syndic dès la cible. CRM « limité au commercial de référence » vs IMM-01 complet ; BI « reporting simple au départ » vs bibliothèque 192 KPI personnalisable ; portail « reporté » vs portails L7 et formulaire portail acquéreur existant.
3. **Stack** : existant Python/FastAPI + HTML/CSS/JS vs cible proposée Next/Nest/TypeScript + Redis/Docker vs décision V4 de ne pas migrer sans audit. Pour un **nouveau** ERP (DIAVICIN), les sources ne disent pas si l'on repart de l'existant préservé ou d'un socle neuf : le principe « préserver fenêtres/classement » suppose une continuité que le nom nouveau interroge.
4. **Pays et localisation** : Maroc/MAD/TVA/IS/CGNC/FR-AR affirmés dans la reprise, mais « pays de commercialisation initial non figé », règles à paramétrer et valider localement dans le V4/CDC. Devise des KPI tantôt EUR, tantôt MAD. Langues FR/EN/AR rapportées dans l'existant, FR/AR dans la reprise.
5. **Client pilote** : promoteur commercialisant ses programmes vs agence multi-promoteurs vs administrateur de biens vs mixte — influence contrats, commissions, droits, portails, données. Non tranché, alors qu'allocation agence et commissions existent déjà dans les formulaires ORO.
6. **Priorités divergentes** : location/syndic en P1 (backlog IMM-009/010) mais P2 « complets » (roadmap) et L6 après livraison ; administration SaaS P2 (PLT-001) mais produit logique séparé dès la vision et L7 ; comptabilité/stocks en V2 (reprise) mais P0 (grille technique) et L3 (V4) ; CRM en V1 (reprise) mais P1 « complet » (grille) et IMM-01 sans lot dédié avant L1 ; production/maintenance dans la référence ERP-Vision mais seulement en extension sectorielle L8, absentes des 15 modules IMM et des CORE (sauf stocks/projets).
7. **Comptabilité automatique** : « génération automatique des écritures après validation » (objectif P0) vs règle V4 « aucune écriture automatique sans règle approuvée et validation métier » et réalité rapportée `write_performed:false`. Le posting reste à construire.
8. **Modèles de données concurrents** : pilote `pilot_*` (records génériques) vs normalisé 162 tables vs ORO 15 tables vs entités conceptuelles V4 vs entités BI — cinq descriptions, aucune cartographie de correspondance fournie ; le CDC KPI exige justement le mapping KPI → tables/champs réels comme prochaine étape. Deux bases PostgreSQL distinctes sans synchronisation : source de vérité unique non établie.
9. **Chiffres à ne pas surinterpréter** : 162 tables/115 formulaires/1 645 champs = modèle/catalogue rapportés, installation et recette non prouvées ; 192 KPI annoncés (l'extraction du catalogue en nomme ~190 selon regroupement des variantes, formules proposées) ; « 35 modules » KASOFT = annonce commerciale ; test OCR/atelier 5/5 local ≠ production ; versions V1–V4 du dossier vs « V5.0 RC06.x » du code vs « README V5.1 » — numérotations documentaires et logicielles entremêlées.
10. **Définitions KPI variantes assumées mais à figer** : taux de commercialisation = vendus/commercialisables (annexe, réservés séparés) vs (réservés + vendus)/commercialisables (CDC) vs « vendus ou réservés selon statut défini » (V4) ; occupation physique vs économique ; consommation budget engagé vs réel ; marge selon revenus reconnus ou prévisionnels. Le catalogue conserve les variantes, mais chaque dashboard doit nommer la sienne.
11. **Décisions métier listées comme à valider avant activation** (CDC §18 + V4 §3.1/22) : pays/référentiel comptable/reconnaissance des revenus/fiscalité/devises ; VEFA (statuts, signature, réservation, échéanciers, exigibilité, pénalités, annulations, remboursements) ; occupation locative (unité louable, travaux, logements de fonction, pondération surface) ; NOI/rentabilité (CapEx/OpEx, frais de gestion, allocations) ; copropriété (clés, fonds de réserve, régularisations, règles locales) ; chantier (mesure d'avancement, pondérations, baseline, EAC) ; devises et écarts de change ; objectifs/seuils et gouvernance ; données réellement disponibles ; classification des données sensibles ; marché initial, cibles clients et ordre, modèle de déploiement/isolation/régions, périmètre MVP exact, intégrations (banques, signature, OCR, GED, cartographie, CRM, portails, API).
12. **Existant double immobilier** : gestion immobilière historique et module ORO séparé coexistent dans les sources ; leur fusion ou coexistence dans DIAVICIN n'est pas spécifiée. De même, « stock » désigne tantôt les lots immobiliers (ORO-STOCKS), tantôt le stock général multi-entrepôts (CORE-06) : homonymie à lever dans le vocabulaire DIAVICIN.

## 13. Lecture DIAVICIN : ce que la synthèse impose au nouveau projet

Dérivé des sources, à valider par le propriétaire produit — pas une exigence des PDF :

- **Périmètre de départ défendable** : L0 (audit/preuves) puis cycle pilote L1+L2 (programme → lot → prospect → réservation → contrat → échéancier → appels → encaissements → impayés), finance L3 jusqu'au posting prouvé, avant d'élargir (chantier/achats, livraison/SAV, location/syndic, portails/SaaS, autres secteurs).
- **Tous postes dès la conception** : matrice rôles §2 appliquée en RBAC+ABAC + RLS, séparation des tâches sur tout flux financier, portails externes cloisonnés par dossier, admin éditeur séparée de l'admin client, auditeur et support journalisés.
- **Formulaires/champs** : repartir des 16 formulaires ORO + gabarits liste/fiche + fiche minimale 9 blocs + fiche programme + pièce financière, chaque écran avec sa fiche de spécification 13 rubriques ; ne reprendre les 115 formulaires/1 645 champs qu'après inventaire réel.
- **KPI** : dictionnaire central d'abord (21 champs, variantes nommées), bibliothèque large mais activation progressive selon sources cartographiées ; aucun KPI « officiel » sans propriétaire, formule versionnée, fraîcheur et test.
- **Décisions à fermer avant code** : §12 points 1 à 5 (place immobilier, fidélité/améliorations, stack et continuité, pays/localisation, client pilote), puis mapping données → KPI et source de vérité unique.
