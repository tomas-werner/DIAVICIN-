# DIAVICIN — État exhaustif effectué / restant par module (base : 4 PDF cahier des charges)
Sources : 4 PDF, 337 pages, 82 322 mots (synthèse `docs/SYNTHESE-PDF.md`). Hiérarchie V4 > CDC KPI > annexe recherche > V1-V3/conversations. Échelle PDF : décrire ≠ déployer ; aucun statut sans preuve.
## Socle commun effectué (tous modules)
- Catalogue 29 modules / 173 formulaires / 35 postes, français, sans données, ligne grisée d'exemple disparaissant à la première saisie, champs métier typés 29/29 modules (lots 0,6).
- CRUD local complet, anti-doublon référence, HT/TVA/TTC centimes exacts, workflows Soumettre/Approuver/Rejeter/Retourner/Clôturer/Annuler, motif obligatoire, séparation des tâches, boîte d'approbation, audit local, échappement HTML (lot 2).
- Recherche globale, palette Ctrl+K/favoris, filtres/tri/pagination, import CSV revue humaine, export CSV global, agenda/relances, alertes, kanban, rapport synthèse PDF, qualité données, sauvegarde locale SHA-256 (lots 11-20,24).
- Auth fail-closed prête (scrypt, session HMAC HttpOnly/Secure/SameSite Strict, anti-bruteforce), RBAC admin/reviewer/editor/viewer, MFA TOTP + secours hachés prêts, RLS tenant fail-closed dans schéma, CSP stricte, gates NO-GO, couches Neon/Cloudinary fail-closed prêtes (lots 1,3,8-10).
- État courant après revue lot 125 : tests 124/124 suites vertes, version 1.5.1 locale non déployée (limite Vercel FREE, alias production lot 107 SSO), aucun secret, aucune donnée réelle, `production_authorized:false`. Historique par lots ci-dessous.
## Restant commun bloquant (portes P0, avant tout module en production)
1. GitHub : dépôt privé vide `DIAVICIN` sous tomas-werner à créer/sélectionner par Yassine → push snapshot puis chaque lot (repli Vercel actuel).
2. Neon FREE : `DATABASE_URL` saisie sécurisée → migrations, CRUD serveur durable, FK/relations, concurrence, RLS tenant A/B prouvé, sauvegarde restaurée.
3. Admin : e-mail + mot de passe saisie sécurisée + `DIAVICIN_SESSION_SECRET` env chiffrée → login réel, enrôlement MFA téléphone.
4. Cloudinary FREE : clés saisie sécurisée → GED/OCR image validation humaine.
5. Recette mobile/accessibilité par Yassine ; données réelles importées par lui après portes fermées ; Vercel Hobby personnel non commercial.
## Par module (29)
| Module | Formulaires effectués | Vues/calculs effectués | Restant spécifique (hors P0 commun) |
|---|---|---|---|
| Direction & pilotage | Tableau de bord direction, Objectifs & KPI, Décisions & comités, Risques & conformité, Reporting consolidé — CRUD local + workflow + ligne grisée | KPI/BI, alertes, rapport synthèse, audit/conformité (lots 4,15,17,37,41) | Dictionnaire KPI 192 (21 champs/KPI), consolidation multi-sociétés serveur, drill-down dossiers sources, snapshots datés, validations seuils direction |
| Foncier & développement | Prospection, faisabilité, acquisition, titres, permis, partenariats — CRUD local + workflow + ligne grisée | Formulaires + vue foncier/projets/stock (lot 33) | Carte/GIS, quotes-parts propriétaires, servitudes, scénarios faisabilité versionnés, circuit décision investissement, conditions suspensives, pièces titres GED |
| Projets immobiliers | Programmes, phases/planning, budget, avancement, PV, clôture — CRUD local + workflow + ligne grisée | Formulaires + vue foncier/projets (lot 33), chantier (27) | Arborescence programme>bâtiment>étage>lot FK, Gantt, budget initial/révisé/engagé/facturé/payé, versions plans, clôture contrôlée |
| Stock immobilier | Résidences, lots, disponibilités, prix, options, vitrine — CRUD local + workflow + ligne grisée | Anti double-vente lecture seule (25), marketing/vitrine (43) | Verrou transactionnel anti-double-réservation serveur, grille lots par étage, surfaces typées, historique statuts, publication vitrine opt-in |
| CRM & commercial | Prospects, clients, visites, devis, réservations, réclamations — CRUD local + workflow + ligne grisée | Pipeline CRM conversion/sources/relances (28) | Dédoublonnage tiers, consentements CNDP, affectation commerciale, activités/timeline, commissions sur encaissé, portail acquéreur réel |
| Ventes & VEFA | Contrats réservation, VEFA/jalons, appels fonds, avenants, désistements, livraisons — CRUD local + workflow + ligne grisée | Échéancier VEFA 100% centimes (22), vue ventes/actes (34) | Contrat figé versionné, génération document, signature, allocation paiements/séquestre, solde/impayés/trop-perçus serveur, remboursements |
| Actes & juridique | Notaire, actes vente, contrats fournisseurs, contentieux, assurances, CNDP — CRUD local + workflow + ligne grisée | Vues ventes/actes (34), juridique/assurances (42) | Registre contrats échéances, clauses/versions, sinistres, conformité CNDP (registre traitements, droits), signature électronique qualifiée |
| Chantier & travaux | Ordres service, situations, attachements, réceptions, réserves, journal — CRUD local + workflow + ligne grisée | Avancement pondéré, réserves, retenues (27) | Marchés/avenants versionnés, quantités, courbe S, pénalités, photos chantier Cloudinary, réception PV signés |
| Achats & fournisseurs | Demandes, appels offres, commandes, fournisseurs, réceptions, évaluation — CRUD local + workflow + ligne grisée | Vue achats/stocks (31), logistique (44) | Comparatif offres, contrôle budget disponible, rapprochement commande-réception-facture 3-way, engagements, retenues garantie |
| Stocks & magasin | Articles, entrées/sorties, inventaires, transferts, alertes, outillage — CRUD local + workflow + ligne grisée | Vue achats/stocks (31), logistique/magasin (44) | Multi-entrepôts/emplacements, lots/séries, valorisation (CMP/FIFO paramétré), seuils réappro, inventaire physique scanné |
| Finance & trésorerie | Budgets, prévisions, encaissements, décaissements, séquestres, financements — CRUD local + workflow + ligne grisée | Trésorerie 13 sem. (19), fiscal/banque (32) | Prévisionnel vs réalisé serveur, séquestres déblocage contrôlé, crédits échéanciers intérêts, limites/seuils paiement, rapprochement auto |
| Comptabilité | Plan comptable, écritures, journaux, lettrage, clôture, états synthèse — CRUD local + workflow + ligne grisée | Aperçu écritures équilibrées HT/TVA/TTC, zéro posting auto (26) | Posting définitif idempotent, auxiliaires, lettrage auto, clôture/réouverture périodes, états synthèse CGNC, analytique programme |
| Fiscalité & taxes | TVA, IS/IR, taxes locales, déclarations, contrôles, échéancier — CRUD local + workflow + ligne grisée | Vue fiscal/banque (32) | Calculs TVA/IS paramétrés validés expert, télédéclarations/export EDI, retenues, pénalités, calendrier obligations par société |
| Banque & rapprochement | Comptes, relevés, rapprochements, chèques/effets, virements, garanties — CRUD local + workflow + ligne grisée | Vue fiscal/banque (32) | Import relevés tracé anti-doublon, appariement proposé scoré, écarts/frais/rejets, validation clôture rapprochement |
| Ressources humaines | Employés, recrutement, contrats, congés, évaluations, formation — CRUD local + workflow + ligne grisée | Vue RH/paie (29) | Dossier employé documents, organigramme/postes, pointage, workflow congés soldes, évaluations campagnes |
| Paie & charges sociales | Éléments paie, bulletins, CNSS/AMO, congés payés, avances, déclarations — CRUD local + workflow + ligne grisée | Vue RH/paie masse salariale saisie (29) | Moteur paie réglementaire Maroc validé, bulletins PDF, déclarations CNSS/AMO/IR, écritures paie, confidentialité renforcée |
| Gestion locative | Baux, locataires, loyers/charges, états lieux, impayés, renouvellements — CRUD local + workflow + ligne grisée | Vue locatif/syndic (30) | Mandats, indexation/prorata paramétrés, quittances, relevés propriétaires, régularisation charges, portail locataire |
| Syndic & copropriété | Copropriétaires, budgets, appels charges, AG, travaux, incidents — CRUD local + workflow + ligne grisée | Vue locatif/syndic (30) | Tantièmes/clés répartition versionnées, votes AG/PV, régularisation recalculable, portail copropriétaire |
| SAV & maintenance | Tickets, interventions, garanties, contrats maintenance, pièces, satisfaction — CRUD local + workflow + ligne grisée | Vue SAV/qualité (35) | SLA/escalades, planning intervenants, garanties par lot/équipement, GMAO préventif, enquête satisfaction |
| Qualité, sécurité, environnement | Contrôles, non-conformités, audits, accidents, permis travail, environnement — CRUD local + workflow + ligne grisée | Vue SAV/qualité (35), audit/conformité (41) | Plans actions correctives, registres HSE, permis travail signatures, indicateurs accidents, audits internes planifiés |
| Documents & OCR | Documents, scan OCR, validation OCR, classement, versions, signatures — CRUD local + workflow + ligne grisée | OCR texte champs/CIN masquée/revue humaine (5), GED vue (36) | Cloudinary upload signé, OCR image multi-pages moteur, antivirus, versions/empreintes, rétention/archivage, signature |
| Analyse & BI | Ratios, analyse postes, budgets vs réel, rentabilité, trésorerie 13 sem., exports — CRUD local + workflow + ligne grisée | KPI (4), trésorerie (19), direction/BI (37), export CSV global (24) | Entrepôt analytique, 192 KPI dictionnaire, snapshots fraîcheur, constructeur rapports, alertes KPI cycle complet |
| Administration & accès | Utilisateurs, rôles, sociétés, paramètres, journal audit, sauvegardes — CRUD local + workflow + ligne grisée | Auth fail-closed/RBAC (1), MFA TOTP prêt (10), backup SHA-256 local (11), matrice postes (23) | Admin réel env, ABAC tenant/société/montant, RLS prouvé A/B, sessions révocation, sauvegarde base restaurée, alertes exploitation |
| Référentiels | Tiers, sociétés/établissements, articles/services, taxes/devises, banques, unités — CRUD local + workflow + ligne grisée | Vue référentiels/admin (38) | Dédoublonnage tiers, identifiants fiscaux contrôlés, tarifs versionnés, devises/taux datés, nomenclatures |
| Workflows & validations | Boîte approbation, circuits, délégations, relances, notifications, exceptions — CRUD local + workflow + ligne grisée | Workflows formulaires séparation tâches (2), kanban (18), vue workflows/portails (39) | Moteur central seuils/délégations/escalades serveur, notifications e-mail/SMS/WhatsApp, délais SLA |
| Portails externes | Acquéreur, locataire, copropriétaire, fournisseur, consentements, demandes — CRUD local + workflow + ligne grisée | Vue workflows/portails (39) | Comptes externes MFA/OTP, cloisonnement dossier, documents/échéances/paiements, consentements révocables, jetons hash |
| Administration SaaS | Tenants, plans/licences, abonnements, support, consommation, supervision — CRUD local + workflow + ligne grisée | Vue SaaS/supervision (40) | Provisioning tenant, facturation SaaS, limites/quotas, support accès exceptionnel journalisé, supervision/alertes, séparation admin éditeur/client |
| Immobilisations & patrimoine | Actifs, amortissements, inventaire physique, cessions, assurances, maintenance — CRUD local + workflow + ligne grisée | Vue GED/immobilisations/contrôle (36) | Plans amortissement fiscaux/comptables, cessions plus/moins-values, inventaire codes-barres, maintenance patrimoine |
| Contrôle de gestion | Centres coût, budgets analytiques, écarts, rentabilité programme, KPI 192, scénarios — CRUD local + workflow + ligne grisée | Direction/BI (37), qualité données (20) | Analytique multi-axes serveur, écarts prix/volume, scénarios versionnés, rentabilité programme complète coûts directs/indirects |

## Correspondance cahier des charges
- IMM-01→15 (CRM, foncier, études, programmes, lots, chantiers, achats immo, commercialisation, contrats, VEFA/paiements, livraison/SAV, locatif, syndic, compta immo, BI immo) : formulaires + vues lecture seule effectués ; restant = relations serveur, transitions autorisées, verrous transactionnels, documents/signatures, posting comptable, portails réels.
- CORE-01→14 (organisations, tiers, catalogue, ventes, achats, stocks, compta, trésorerie, projets, RH, documents, workflow, reporting, audit) : socle formulaires/workflows/audit local effectué ; restant = multi-tenant serveur prouvé, moteur workflow central, entrepôt BI, audit append-only base.
- KPI 192 / 15 domaines : KPI calculés sur saisies effectués ; restant = dictionnaire 21 champs/KPI, propriétaires métier, formules versionnées, fraîcheur, tests par KPI.
- 115 formulaires/1 645 champs DIAVIFIN et 16+4 formulaires ORO : copiés/adaptés lots 93-100, brouillon local validation humaine ; restant = FK/options/droits/CRUD serveur et recette signée.
- Modèle SQL 162 tables rapporté : schéma initial DIAVICIN + RLS préparés ; restant = modèle physique complet migré/prouvé sur Neon.
- Portes production 10-11, preuves PR-001→010, scénarios recette 10 + 18 UAT KPI + 6 SEC + 12 NFR : restant à collecter/prouver avant `production_authorized:true`.

## Lots 45-68 (2026-12-29, continuation automatique autorisée)
Effectués et déployés Vercel après chaque lot, tests 67/67, version 0.61.0 : dictionnaire KPI 192/15 domaines/21 champs (45), outbox notifications manuelle (46), rapprochement bancaire scoré (47), dédoublonnage tiers (48), crédits/séquestres échéanciers (49), amortissements (50), paie simulateur paramétré (51), TVA synthèse (52), Gantt projets (53), budget programme (54), commissions sur encaissé (55), SLA SAV (56), inventaire écarts CMP (57), rapprochement 3-way (58), locatif indexation/prorata (59), tantièmes syndic (60), lettrage proposé (61), échéancier fiscal (62), congés jours ouvrés (63), CNDP registre/droits (64), portails jetons hash (65), quotas tenant SaaS (66), rétention sauvegarde (67), supervision portes (68). Règles métier paramétrées par la société, validation humaine, zéro écriture/envoi automatique.
Restant inchangé : portes P0 externes (GitHub privé, Neon, admin/session, Cloudinary, recette mobile Yassine), relations serveur FK/verrous transactionnels, documents/signatures, posting comptable définitif, portails externes réels, moteur paie/fiscal validé, entrepôt BI, preuves production. Production NO-GO.

## Lots 69-76 (2026-12-29, continuation automatique autorisée)
Effectués et déployés Vercel après chaque lot, tests 75/75, version 0.69.0 : intégrité relations/références orphelines (69), registre GED versions/empreintes/signatures (70), plan posting comptable idempotent à valider (71), fraîcheur/couverture BI (72), matrice preuves UAT/production (73), rentabilité programme et scénario stress (74), SLA workflows/escalades proposées (75), revue accès/séparation des tâches (76). Validation humaine, zéro écriture/envoi/posting automatique, aucun secret, aucune donnée réelle. Déploiement final dpl_8iZtWVkPo8eVGSjCLmf1xT6aJ3ot READY vérifié API, SSO 302.
Restant inchangé : portes P0 externes (GitHub privé, Neon, admin/session, Cloudinary, recette mobile Yassine), relations serveur FK/verrous transactionnels, documents/signatures qualifiées, posting comptable définitif serveur, portails externes réels, moteur paie/fiscal validé, entrepôt BI serveur, preuves production. Production NO-GO, production_authorized:false.


## Lots 77-80 (2026-12-29, continuation automatique autorisée)
Effectués et déployés Vercel après chaque lot, tests 79/79, version 0.73.0 : grille des lots par étage/surfaces/statuts (77), comparatif des offres achats et budget sans attribution automatique (78), courbe S chantier et pénalités uniquement paramétrées par la société (79), écarts prix/volume du contrôle de gestion (80). Validation humaine, zéro écriture/attribution/posting automatique, aucun secret, aucune donnée réelle.
Restant inchangé : portes P0 externes (GitHub privé, Neon, admin/session, Cloudinary, recette mobile Yassine), relations serveur FK/verrous transactionnels, documents/signatures qualifiées, posting comptable définitif serveur, portails externes réels, moteur paie/fiscal validé, entrepôt BI serveur, preuves production. Production NO-GO, production_authorized:false.

## Lot 81 (2026-12-29, continuation automatique autorisée)
Effectué et déployé : faisabilité foncière locale, versions de scénarios, recettes/coûts/marge en centimes exacts et stress recettes −10 % / coûts +10 %, tests 80/80, version 0.74.0, déploiement dpl_BH9LeZrBrkt2AvSfZXXEAgAnTmwN READY, SSO 302. Restant foncier : GIS, quotes-parts, servitudes, conditions suspensives, pièces titres GED et circuit décision investissement serveur. Portes P0 et production NO-GO inchangées.

## Lot 82 (2026-12-29, continuation automatique autorisée)
Effectué et déployé : allocation VEFA locale par dossier, contrat/appelé/payé/séquestre/solde/impayés/trop-perçus en centimes exacts, tests 81/81, version 0.75.0, déploiement dpl_AMFSNVxcMiv27YkwJSV4yft3fJvP READY, SSO 302. Restant VEFA : contrat figé versionné, génération document, signature, déblocage séquestre et remboursements serveur. Portes P0 et production NO-GO inchangées.

## Lot 83 (2026-12-29, continuation automatique autorisée)
Effectué et déployé : soldes stocks locaux par entrepôt/emplacement et article, entrées/sorties, seuils de réapprovisionnement, manques et soldes négatifs, tests 82/82, version 0.76.0, déploiement dpl_HuruPY7YXANdDpy2EB2ucZTCkycf READY, SSO 302. Correctif déploiement : rendus des lots récents dans app-current.js pour éviter E2BIG. Restant stocks : lots/séries, valorisation CMP/FIFO paramétrée, inventaire scanné et verrous serveur. Portes P0 et production NO-GO inchangées.

## Lot 84 (2026-12-29, continuation automatique autorisée)
Effectué et déployé : suivi HSE local des actions ouvertes/en retard, gravité critique/majeure, responsables manquants, permis expirés et accidents/incidents, tests 83/83, version 0.77.0, déploiement dpl_287VwPq5Kh1CfMxHpmKSnM6XimHf READY, SSO 302. Restant HSE : plans d’actions signés, registres réglementaires, permis signés, audits planifiés et indicateurs accidents serveur. Portes P0 et production NO-GO inchangées.

## Lot 85 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : contrôle foncier local des quotes-parts par titre foncier (total et écart à 100 %), servitudes, conditions suspensives en retard et pièces titres manquantes, tests 84/84, version 0.78.0, déploiement dpl_CkkduR2VbFoJnnRy6WvMesKHfJkg READY, SSO 302. Plan des travaux avant chaque prochaine tâche : docs/TRAVAUX-AVANT-CHAQUE-TACHE.md. Restant foncier : GIS/carte, circuit décision investissement, pièces titres GED et signature serveur. Portes P0 et production NO-GO inchangées.

## Lot 86 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : arborescence locale programme/bâtiment/étage/lot, lots orphelins sans programme et bloqueurs de clôture (lignes ouvertes, réserves), tests 85/85, version 0.79.0, déploiement dpl_5mg1tUTZDSUD9YyL3hANTs6W9Sos READY, SSO 302. Restant projets : relations FK serveur, versions de plans, clôture contrôlée transactionnelle. Portes P0 et production NO-GO inchangées.

## Lot 87 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : timeline CRM locale, activités, relances en retard, dossiers sans responsable et consentements manquants, tests 86/86, version 0.80.0, déploiement dpl_8EdU9pP4pBLRrdkj7sReEFWhJABi READY, SSO 302. Restant CRM : affectation commerciale serveur, portail acquéreur réel, notifications après consentement. Portes P0 et production NO-GO inchangées.

## Lot 88 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : contrôle local des relevés bancaires saisis, empreinte anti-doublon compte+date+montants+référence, lignes non rapprochées et totaux débit/crédit/solde en centimes exacts, tests 87/87, version 0.81.0, déploiement dpl_BEaxhB5q7EcSSU1iAc996on4Rfws READY, SSO 302. Restant banque : import fichier tracé serveur, validation de clôture du rapprochement, écarts/frais/rejets. Portes P0 et production NO-GO inchangées.

## Lot 89 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : comparaison locale finance prévisionnel vs réalisé en centimes exacts, écart, taux de réalisation et écarts défavorables > 10 % signalés, tests 88/88, version 0.82.0, déploiement dpl_GyvFRR7KEytnsMy4DEyYTyz92m9t READY, SSO 302. Restant finance : versions de budget serveur, re-prévision glissante, validation DAF. Portes P0 et production NO-GO inchangées.

## Lot 90 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : vue locale comptabilité auxiliaires (soldes par tiers) et analytique (axes couverts, lignes sans tiers ou sans axe, déséquilibre débit/crédit en centimes exacts), tests 89/89, version 0.83.0, déploiement dpl_794dw7YY9Q5ebd2tbyjjXVpV59Lp READY, SSO 302. Restant comptabilité : plan comptable serveur, posting définitif, clôture contrôlée. Portes P0 et production NO-GO inchangées.

## Lot 91 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : préparation locale des déclarations fiscales saisies (prêtes à valider, déposées, en retard non déposées, pièces manquantes, montant estimé en centimes exacts), tests 90/90, version 0.84.0, déploiement dpl_4VgwPvQ8vrfP4h1EgpUYion7vmN4 READY, SSO 302. Restant fiscalité : formats officiels de dépôt, signature, accusés serveur. Portes P0 et production NO-GO inchangées.

## Lot 92 (2026-12-29, travaux listés avant la tâche)
Effectué et déployé : vue locale RH dossier employé et organigramme (effectif, managers distincts, sans manager hors direction, dossiers incomplets, contrats à échéance ≤ 30 jours), tests 91/91, version 0.85.0, déploiement dpl_BQC9pFqE42dgsLyQGb9LdS26nWho READY, SSO 302. Restant RH : dossier personnel GED serveur, signatures, organigramme visuel. Portes P0 et production NO-GO inchangées.

- Lots 93-96 (2026-12-29) : copier-coller DIAVIFIN adapté — atelier 12 formulaires utiles, module ORO 20 formulaires, ratios/indisponibles motivés, grille/pivot ; tests 95/95, version 0.89.0, déploiement final dpl_Cy7D6kmL1xTDNAURkGjMxRzXV4Jg, SSO 302, production NO-GO.
- Lot 97 (2026-12-29) : formulaires DIAVIFIN familles 01-05 copiés/adaptés (35/458), écran + brouillon local humain, tests 96/96, version 0.90.0, READY/SSO, production NO-GO. Restant formulaires DIAVIFIN : familles 06-20 (80/1 187), puis FK/options/droits/CRUD serveur.
- Lot 98 (2026-12-29) : formulaires DIAVIFIN familles 06-10 copiés/adaptés (19/292, cumul 54/750), tests 97/97, version 0.91.0, READY/SSO, production NO-GO. Restant : familles 11-20 (61/895), puis serveur.
- Lot 99 (2026-12-29) : formulaires DIAVIFIN familles 11-15 copiés/adaptés (17/278, cumul 71/1 028), tests 98/98, version 0.92.0, READY/SSO, production NO-GO. Restant : familles 16-20 (44/617), puis serveur.
- Lots 97-100 (2026-12-29) : tous les formulaires DIAVIFIN copiés/adaptés dans DIAVICIN, total exhaustif 115 formulaires / 1 645 champs / 20 familles (447 requis, 470 lecture seule), métadonnées SQL/type/ordre/affichage préservées, écran recherche/sélection/champs essentiels-détail-expert, brouillon local après clic humain, aucune donnée confidentielle ni secret, tests 99/99, version 0.93.0, déploiement final READY/SSO. Restant : FK et options de listes serveur, droits par rôle sur ces formulaires, CRUD durable Neon/RLS tenant A/B, workflows/posting/portails serveur, portes P0, production NO-GO production_authorized:false.

## Mise à jour lots 101-104 (2026-12-29, copier-coller DIAVIFIN adapté)
Effectué : matching proposé (paires uniques/ambiguïtés/partiel), closing
checklist/aperçu/garde, import center plan CSV/doublons, budget builder
distribution/mensuel/consolidation — local, validation humaine, zéro écriture
automatique, aucune donnée/secret, tests 103/103, version 0.97.0, Vercel READY SSO.
Restant : persistance/commit serveur matching, verrou clôture transactionnel,
import tracé serveur formats officiels, scénarios budget serveur/approbation DAF,
portes P0 externes inchangées, production NO-GO.

## Lots 105-108 (2026-12-29, audit structure conventionnée CDC)
Constat Yassine confirmé et corrigé : structure CDC reprise comme conventionnée
(docs/AUDIT-STRUCTURE-CDC.md). Lot 105 référentiel structurel : 3 produits
(Business / SaaS Administration éditeur / Portails externes), 3 couches
(socle CORE / immobilier IMM / extensions), IMM-01→15 et CORE-01→14 couverts
15/15 et 14/14, navigation 10/10, 29/29 modules reclassés sans suppression,
maturité TEST-LOCAL, cycle minimal affiché. Lot 106 menu latéral regroupé par
les 10 entrées conventionnées, produit/couche/codes par module. Lot 107 fiche
commune 9 blocs + statuts document financier et transitions autorisées.
Lot 108 fiche spécification écran 13 rubriques générée pour 173 formulaires :
code/tests prêts (107/107, version 1.1.0) mais déploiement bloqué par la limite
Vercel FREE 100 déploiements/jour (402, retry 24 h), aucun paiement conformément
à la règle FREE ; alias production = lot 107 READY SSO 302, relancer
`node tools/deploy-vercel.mjs lot108-spec-ecran` après la fenêtre.
Restant structurel : gabarits liste/fiche différenciés, entités/FK serveur Neon,
modèle 162 tables migré/prouvé, RBAC+ABAC serveur, séparation réelle
Business/SaaS Admin/Portails (comptes/journaux/interfaces), recette signée par
fiche écran, portes P0 externes, production NO-GO production_authorized:false.

## Lots 109-112 locaux regroupés — structure CDC (2026-12-29, non déployés, limite Vercel FREE)
Effectué local testé : gabarits liste/fiche 10 entrées + fiche programme 9 groupes + pièce financière 6 blocs (109) ; entités conceptuelles 13 domaines + 7 relations structurantes (110) ; 3 modèles SQL distingués pilote 19 / normalisé 162 / ORO 15 (111) ; séparation 3 produits périmètres autorisés/refusés fail-closed (112). Tests 111/111, version 1.2.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-112 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-112-structure-cdc`, vérifier READY/SSO. Alias production reste lot 107 READY.
Restant : FK/entités serveur Neon, modèle 162 migré/prouvé + mapping/source de vérité, RBAC+ABAC serveur, comptes/journaux/interfaces produits distincts, recette signée par fiche écran, portes P0 (GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile), production NO-GO `production_authorized:false`.

## Lots 113-116 locaux regroupés — restant structure CDC (2026-12-29, non déployés, limite Vercel FREE)
Effectué local testé : RBAC+ABAC fail-closed (113) ; recette par fiche écran 8 critères × 173 formulaires, signé = 0 (114) ; preuves PR/UAT/SEC/NFR + portes P0, production_authorized false (115) ; cartographie modèles/source de vérité unique, 7 vagues, migrés prouvés = 0 (116). Tests 115/115, version 1.3.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-116 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-116-structure-cdc`, vérifier READY/SSO. Alias production reste lot 107 READY : https://diavicin.vercel.app
Restant structurel serveur inchangé : FK/entités Neon + RLS tenant A/B prouvés, modèle 162 migré/prouvé + décision source de vérité, RBAC+ABAC enforcement serveur, comptes/journaux/interfaces produits distincts, recette mobile signée par Yassine, preuves PR/UAT/SEC/NFR réelles, portes P0 (GitHub privé DIAVICIN, Neon/admin/Cloudinary saisie sécurisée), production NO-GO `production_authorized:false`.

## Lots 117-120 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE)
Effectué local testé : bulletins paie préparés centimes exacts/incomplets (117) ; relevés propriétaires locatifs honoraires paramétrés/net/impayés (118) ; votes AG syndic quorum/majorité paramétrés seulement (119) ; planning SAV/GMAO préventive retards/conflits (120). Tests 119/119, version 1.4.0, scan secrets ciblé 0, aucune donnée réelle, zéro paiement/décision/affectation automatique.
Déploiement unique lots 108-120 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-120-restants`, vérifier READY/SSO. Alias production reste lot 107 READY : https://diavicin.vercel.app
Restant : moteur paie réglementaire/PDF/déclarations serveur, mandat/régularisation/portail/paiement propriétaire, convocation/PV signé/portail AG, affectation/notifications/pièces GMAO, structurel serveur FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves, portes P0 (GitHub privé DIAVICIN, Neon/admin/Cloudinary saisie sécurisée, recette mobile), production NO-GO `production_authorized:false`.

## Lots 121-124 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE)
Effectué local testé : rétention documentaire préparée sans suppression automatique ni durée légale inventée (121) ; constructeur de rapports BI en plan, TTC centimes exacts (122) ; tarifs versionnés, chevauchements signalés (123) ; seuils d'approbation workflows paramétrés société, niveaux proposés, aucune approbation automatique (124). Tests 123/123, version 1.5.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-124 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-124-restants`, vérifier READY/SSO. Alias production reste lot 107 READY : https://diavicin.vercel.app
Restant : GED serveur Cloudinary/legal hold/destruction tracée, entrepôt BI/planification/droits, référentiel tarifs serveur/approbation/FK, enforcement seuils/délégations/journal signé, file suivante portails demandes/SaaS facturation préparée/immobilisations cessions/contrôle de gestion scénarios versionnés, structurel serveur FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves, portes P0 (GitHub privé DIAVICIN, Neon/admin/Cloudinary saisie sécurisée, recette mobile), production NO-GO `production_authorized:false`.

## Lot 125 — Revue complète avant suite (2026-12-29, local non déployé)
Effectué : revue structure CDC/catalogue 29-173-35/formulaires DIAVIFIN 115-1 645/lots 0-124, smoke 119 scripts, fuzz moteurs, correction des bugs prouvés (favoris comptés comme saisies, permissions transitions API/locale, sauvegarde brouillons DIAVIFIN, CSV anti-formules, pagination, soumission filtrée, portes configuré≠prouvé, schéma SQL tenant), préparation lots 126-130. Détail : docs/REVUE-AVANT-SUITE-125.md. Tests 124/124, version 1.5.1, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-125 dès fenêtre Vercel FREE ouverte, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app
Restant : lots préparés 126 portails demandes, 127 SaaS facturation, 128 immobilisations cessions, 129 scénarios contrôle de gestion, 130 performance/accessibilité ; serveur FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile Yassine ; production NO-GO `production_authorized:false`.

## Lots 126-130 locaux regroupés — points préparés au lot 125 (2026-12-29, non déployés, limite Vercel FREE)
Effectué local testé : demandes portails externes dossier lié/consentement/retards/pièces, aucun accès externe automatique (126) ; facturation SaaS préparée prorata centimes exacts/taxes paramétrées/impayés, aucune facture automatique (127) ; cessions immobilisations VNC/plus-moins-value centimes exacts, pièces/approbations manquantes (128) ; scénarios contrôle de gestion versionnés, écarts centimes exacts, validation manquante (129) ; performance/accessibilité audit local sections/scripts/aria-live/skip link, recette signée = 0, aucun cache sans preuve (130). Tests 129/129, version 1.6.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-130 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-130-restants`, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app
Restant : comptes externes portails OTP/MFA/cloisonnement prouvé, provisioning/paiement/facturation légale SaaS, plans fiscaux/comptables cessions + posting, analytique multi-axes/versions figées/drill-down, recette clavier/zoom/mobile signée par Yassine ; structurel serveur FK/RLS/162/RBAC-ABAC/produits distincts/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile ; production NO-GO `production_authorized:false`.
## Lots 131-134 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE)
Effectué local testé : consolidation multi-sociétés préparée, éliminations saisies seulement (131) ; historique statuts stock et vitrine opt-in explicite, aucune publication automatique (132) ; remboursements/désistements VEFA centimes exacts, retenues paramétrées, aucun paiement automatique (133) ; marchés/avenants/quantités chantier centimes exacts, avenants sans approbation signalés (134). Tests 133/133, version 1.7.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-134 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-134-restants`, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app (SSO 302 vérifié).
Restant : consolidation serveur/devises/drill-down, verrou stock/publication/historique append-only serveur, signature/séquestre/paiement/comptabilisation VEFA, plans/PV signés/photos/réception chantier serveur ; structurel FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile ; production NO-GO `production_authorized:false`.
## Lots 135-138 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE)
Effectué local testé : engagements achats/budget disponible/retenues centimes exacts (135) ; lots/séries et valorisation stocks CMP/FIFO paramétrée (136) ; limites paiement/déblocage séquestre préparés sans déblocage automatique (137) ; périodes/états de synthèse préparés sans clôture automatique (138). Tests 137/137, version 1.8.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-138 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-138-restants`, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app (SSO 302 vérifié).
Restant : contrôle budget/engagements FK/libération retenues serveur, valorisation historisée/inventaire scanné/verrous stocks, séquestre bancaire/signatures/posting, verrou période/états CGNC officiels/archivage ; structurel FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile ; production NO-GO `production_authorized:false`.

## Lots 139-142 locaux regroupés — KPI validés, formulaires et formules (2026-12-29, non déployés, limite Vercel FREE)
Validation Yassine : tous les KPI suggérés sont validés. Effectué local testé : dictionnaire 192/192 validé avec définitions, formules, numérateur/dénominateur, unité, sens, fréquence, sources/formulaires, propriétaire, validateur, fraîcheur, historique, drill-down, test et justification (139) ; 192 formulaires KPI avec variables de formule, cible/seuils paramétrés, source/preuve, responsable, validateur et commentaire, enregistrement local après vérification humaine (140) ; moteur taux/ratio/moyenne/écart/somme/compte avec substitution, résultat, justification, source et nd motivé, tableau filtrable domaine/recherche avec formules visibles (141) ; historique mesures/variation période précédente et export CSV anti-formules (142). Seuils d'alerte/critiques restent à paramétrer par la société, aucun seuil inventé, aucune alerte ni décision automatique. Tests 141/141, version 1.9.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-142 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-142-kpi-valides`, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app (SSO 302 vérifié).
Restant KPI serveur : mesures/snapshots Neon par tenant/société/période, alimentation automatique depuis formulaires sources FK, seuils/cibles validés par société, alertes cycle complet, drill-down dossiers, preuves UAT KPI ; structurel FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile ; production NO-GO `production_authorized:false`.

## Lots 143-146 locaux regroupés — reprise CDC + brainstorm conservé (2026-12-29, non déployés, limite Vercel FREE)
Consigne Yassine : reprendre les éléments convenus au cahier des charges tout en gardant les éléments brainstormés et ajoutés ici. Audit d'écarts écrit avant lots dans `docs/AUDIT-STRUCTURE-CDC.md`, travaux listés avant chaque tâche dans `docs/TRAVAUX-AVANT-CHAQUE-TACHE.md`.
Effectué local testé : matrice CDC↔brainstorm 13 éléments conventionnés / 6 ajouts brainstormés, origine/maturité TEST-LOCAL/preuve locale/écart, supprimés = 0 (143) ; roadmap L0-L8 + backlog DIAV 19 dont 13 P0 + BI 12 avec portes/preuves locales, fermés prouvés = 0 (144) ; recette CDC 10 scénarios immobiliers + 18 UAT KPI + 6 SEC + 12 NFR = 46 contrôles, signés = 0 (145) ; architecture API versionnée/idempotence/ETag/OpenAPI, jobs retry/dead-letter, observabilité, migration dry-run/rollback/réversibilité, ADR 9 dont 4 décisions brainstorm/Yassine conservées et 5 décisions CDC ouvertes, connecteurs activés = 0 (146). Écrans branchés, tests 145/145, version 2.0.0, scan secrets ciblé 0, aucune donnée réelle. Correctif test audit125 : version santé contrôlée au format semver au lieu d'une valeur figée devenue obsolète.
Déploiement unique lots 108-146 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-146-cdc-brainstorm`, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app (SSO 302 vérifié précédemment).
Restant : preuves serveur FK/RLS Neon tenant A/B, modèle 162 migré/source de vérité, enforcement RBAC+ABAC, produits distincts comptes/journaux/interfaces, recette mobile/écrans signée, décisions ADR ouvertes stack/localisation/client pilote/source de vérité/intégrations, portes P0 GitHub privé + Neon/admin-session/Cloudinary saisie sécurisée + recette mobile, données réelles par Yassine après portes fermées ; production NO-GO `production_authorized:false`.

## Lots 147-150 locaux regroupés — contrats CDC détaillés + brainstorm conservé (2026-12-29, non déployés, limite Vercel FREE)
Travaux listés avant exécution dans `docs/TRAVAUX-AVANT-CHAQUE-TACHE.md`. Effectué local testé : contrats API/OpenAPI 7 groupes produits/transverse avec permissions, pagination bornée, erreurs, idempotence et ETag, endpoints activés = 0 (147) ; jobs/observabilité 6 files avec retry/dead-letter, métriques/alertes paramétrées, workers/envois automatiques = 0 (148) ; migration dry-run/réconciliation/réversibilité 7 étapes à portes bloquantes, migrés prouvés/migrations lancées/signés = 0 (149) ; dossiers ADR-005→009 options/critères/preuves/décideurs, ADR-001→004 brainstorm/Yassine conservées, fermées ici/connecteurs = 0 (150). Écrans branchés, tests 149/149, version 2.1.0 (package et health alignés), scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-150 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-150-cdc-brainstorm`, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app
Restant : implémentation serveur API/OpenAPI/auth, worker permanent/supervision, décision source de vérité + migration Neon/RLS prouvée, arbitrages ADR Yassine/expert/client pilote, FK/162/RBAC-ABAC/produits distincts/recette signée/preuves, portes P0 GitHub privé + Neon/admin-session/Cloudinary saisie sécurisée + recette mobile ; production NO-GO `production_authorized:false`.

## Lots 151-154 locaux regroupés — cycles, règles, exploitation, risques CDC + brainstorm conservé (2026-12-29, non déployés, limite Vercel FREE)
Travaux listés avant exécution dans `docs/TRAVAUX-AVANT-CHAQUE-TACHE.md`. Effectué local testé : cycles bout en bout foncier 7/programme 8/VEFA 11/locatif/syndic/transversal avec preuves et portes, transitions serveur prouvées = 0 (151) ; règles intégrité, multi-tenant, accès, secrets, GED/OCR validation humaine et KPI validés, preuves serveur/secrets activés = 0 (152) ; environnements local/pré-production/production NO-GO, release regroupée, continuité et support, déploiements/restaurations prouvés ici = 0 (153) ; registre 7 risques/contradictions avec mitigation/propriétaire/preuve, fermés/tranchées ici = 0 (154). Brainstorm conservé : 29 modules/173 formulaires/35 postes, DIAVIFIN 115/1 645, KPI 192 validés/formulaires/formules. Écrans branchés, tests 153/153, version 2.2.0, scan secrets ciblé 0, aucune donnée réelle.
Déploiement unique lots 108-154 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-154-cdc-brainstorm`, vérifier READY/SSO. Alias production reste lot 107 : https://diavicin.vercel.app
Restant : FK/verrous/signatures bout en bout, enforcement Neon/RLS/RBAC-ABAC, GED Cloudinary/antivirus/OCR image, environnements distincts/sauvegarde restaurée/formation signée, arbitrages risques/ADR, portes P0 GitHub privé + Neon/admin-session/Cloudinary saisie sécurisée + recette mobile ; production NO-GO `production_authorized:false`.


## Lots 155-158 (2026-12-29)
Glossaire FR, cycle de vie des données/droits, formation par poste et support/incidents/changements préparés localement, CDC + brainstorm conservés, actifs/signés ici = 0, tests 157/157, version 2.3.0, NON déployés limite Vercel FREE, production NO-GO. Restant : validation métier/CNDP/formation/support réels signés, serveur et portes P0.

## Lots 159-162 (2026-12-29)
Conventions nommage/codes, paramètres société versionnés, contrats échange import/export et langues FR/EN/AR/accessibilité préparés localement, CDC + brainstorm conservés, actifs/signés ici = 0, tests 161/161, version 2.4.0, NON déployés limite Vercel FREE, production NO-GO. Restant : registre/paramètres/fichiers serveur, traductions/recette signées, serveur et portes P0.

## Lots 163-166 (2026-12-29)
Audit/traçabilité, notifications/consentements, documents/signatures et déploiement regroupé/portes release préparés localement, CDC + brainstorm conservés, actifs/signés ici = 0, tests 165/165, version 2.5.0, NON déployés limite Vercel FREE, production NO-GO. Restant : journaux/fournisseurs/GED-signatures serveur, fenêtre FREE, recette signée, serveur et portes P0.

## Lots 167-170 (2026-12-29)
Sécurité sessions/appareils fail-closed, sauvegarde/restauration drill manifeste SHA-256, validation contrats API tenant/idempotence/pagination/ETag et grille recette mobile/accessibilité signable préparés localement, CDC + brainstorm conservés, actifs/signés/endpoints ici = 0, tests 169/169, version 2.6.0, NON déployés limite Vercel FREE, production NO-GO. Restant : enforcement serveur/MFA téléphone, dump+restauration isolée prouvés, API serveur, recette téléphone signée par Yassine, serveur et portes P0.

## Lots 171-174 (2026-12-29)
API rate-limit/anti-abus, preuve RLS tenant A/B, OCR image multi-pages revue humaine et snapshots KPI/cycle d'alerte préparés localement, CDC + brainstorm conservés, actifs/prouvés/alertes ici = 0, tests 173/173, version 2.7.0, NON déployés limite Vercel FREE, production NO-GO. Restant : enforcement serveur, Neon/RLS FORCE tenant A/B réel, Cloudinary/OCR/antivirus, mesures KPI Neon/seuils société/UAT, serveur et portes P0.

## Lots 175-178 (2026-12-29)
Concurrence optimiste/verrous, idempotence écritures critiques, outbox/jobs durables et provisioning tenant/séparation produits préparés localement, CDC + brainstorm conservés, actifs/comptes/envois ici = 0, tests 177/177, version 2.8.0, NON déployés limite Vercel FREE, production NO-GO. Restant : transactions/index Neon, table idempotence, worker/fournisseurs, comptes/journaux/interfaces distincts, serveur et portes P0.

## Lots 179-182 (2026-12-29)
Feature flags progressifs tenant, webhooks signés anti-replay, indexation recherche tenant et portabilité/export-suppression préparés localement, CDC + brainstorm conservés, actifs/envois/indexés/exports/suppressions ici = 0, tests 181/181, version 2.9.0, NON déployés limite Vercel FREE, production NO-GO. Restant : enforcement serveur/audit/rollback, fournisseurs/clés sécurisées/livraison prouvée, moteur recherche isolation/pertinence, extraction Neon-GED/CNDP, serveur et portes P0.

## Lots 183-186 (2026-12-29)
Chiffrement/rotation clés, antivirus/quarantaine GED, quotas FREE anti-dépassement coût 0 et reprise incident tabletop préparés localement, CDC + brainstorm conservés, actifs/scannés/achetés/restaurés ici = 0, tests 185/185, version 3.0.0, NON déployés limite Vercel FREE, production NO-GO. Restant : KMS/rotation, antivirus serveur, compteurs fournisseurs, exercice RPO/RTO réel, serveur et portes P0.

## Lots 187-190 (2026-12-29)
Dépendances/SBOM/licences, budgets performance/charge isolés, journal décisions/approbations et pilote MVP/go-no-go préparés localement, CDC + brainstorm conservés, installés/lancés/décidés/signés ici = 0, tests 189/189, version 3.1.0, NON déployés limite Vercel FREE, production NO-GO. Restant : SBOM CI/audit réel, mesures NFR isolées, arbitrages ADR signés, client pilote/UAT, serveur et portes P0.

## Lots 191-194 (2026-12-29)
Design system/accessibilité, hors ligne/synchronisation, fichiers bancaires/intégrations et gouvernance OCR/IA préparés localement, CDC + brainstorm conservés, signés/synchronisés/envois/décisions ici = 0, tests 193/193, version 3.2.0, NON déployés limite Vercel FREE, production NO-GO. Restant : recette visuelle/mobile signée, PWA/API serveur, banques/fournisseurs sécurisés, corpus/benchmark OCR, serveur et portes P0.

## Lots 195-198 (2026-12-29)
Numérotation des pièces/séquences tenant, calendrier ouvrable paramétré société, gabarits impression/PDF versionnés et archivage probant/chaîne de conservation préparés localement, CDC + brainstorm conservés, actifs/émis/archivés légalement ici = 0, tests 197/197, version 3.3.0, NON déployés limite Vercel FREE, production NO-GO. Restant : séquences transactionnelles Neon, calendrier tenant serveur, moteur PDF/signatures, GED Cloudinary/horodatage/CNDP, serveur et portes P0.

## Lots 199-202 (2026-12-29)
Devises/taux/arrondis société, pièces jointes/contrôles de dépôt, délégations temporaires d'approbation et clôture d'exercice/report préparés localement, CDC + brainstorm conservés, conversions/dépôts/approbations/clôtures automatiques ici = 0, tests 201/201, version 3.4.0, NON déployés limite Vercel FREE, production NO-GO. Restant : taux historisés/écarts de change, Cloudinary/antivirus/GED, enforcement délégations RBAC+ABAC, posting/verrou période/états officiels, serveur et portes P0.

## Lots 203-206 (2026-12-29)
Cautions/garanties, sinistres assurances, contrats récurrents/renouvellements et inventaire physique des immobilisations préparés localement, CDC + brainstorm conservés, émissions/déclarations/renouvellements/sorties automatiques ici = 0, tests 205/205, version 3.5.0, NON déployés limite Vercel FREE, production NO-GO. Déploiement unique lots 108-206 dès fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-206-cdc-brainstorm`, puis vérifier READY/SSO. Restant : banque/signatures/hors bilan, assureur/expertise/GED, notifications/facturation/enforcement, scan terrain/photos/posting, serveur et portes P0.

## Lot 207 (2026-12-29)
Provisions · risques et charges préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 206/206, version 3.5.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : avis expert/juridique, posting définitif, suivi serveur et pièces GED. Serveur et portes P0 externes.

## Lot 208 (2026-12-29)
Notes de frais · avances personnel préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 207/207, version 3.5.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : OCR reçus GED, paie/banque, contrôles plafonds société et posting serveur. Serveur et portes P0 externes.

## Lot 209 (2026-12-29)
Réceptions travaux · provisoire et définitive préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 208/208, version 3.5.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : PV/photos GED, signatures, garanties bancaires et verrous serveur. Serveur et portes P0 externes.

## Lot 210 (2026-12-29)
Consultations entreprises · appels d'offres préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 209/209, version 3.6.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : portail entreprises, signatures, notifications consenties et enforcement serveur. Serveur et portes P0 externes.

## Lot 211 (2026-12-29)
Autorisations urbanisme · permis préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 210/210, version 3.6.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : dépôt officiel, observations administration, affichage et conformité serveur. Serveur et portes P0 externes.

## Lot 212 (2026-12-29)
Bornage · géomètre préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 211/211, version 3.6.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : géomètre agréé, convocation voisins, PV signé et conservation foncière serveur. Serveur et portes P0 externes.

## Lot 213 (2026-12-29)
Études techniques · bureaux de contrôle préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 212/212, version 3.6.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : rapports signés, levée des réserves, GED et verrous chantier serveur. Serveur et portes P0 externes.

## Lot 214 (2026-12-29)
Mandats agences · commercialisation préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 213/213, version 3.7.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : mandats signés, portail agences, commissions sur encaissé et notifications consenties serveur. Serveur et portes P0 externes.

## Lot 215 (2026-12-29)
Actes notariés · vente préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 214/214, version 3.7.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : notaire, acte signé, conservation foncière et posting serveur. Serveur et portes P0 externes.

## Lot 216 (2026-12-29)
Livraison · remise des clés préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 215/215, version 3.7.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : PV signé, clés, garanties/SAV et portail acquéreur serveur. Serveur et portes P0 externes.

## Lot 217 (2026-12-29)
Copropriété · appels de charges préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 216/216, version 3.7.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : appels émis, encaissements, relances consenties et comptabilité serveur. Serveur et portes P0 externes.

## Lot 218 (2026-12-29)
Mainlevées · garanties hypothécaires préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 217/217, version 3.8.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : banque, acte de mainlevée, conservation foncière et journal signé serveur. Serveur et portes P0 externes.

## Lot 219 (2026-12-29)
Provenance des chiffres et registre d'hypothèses finance préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 218/218, version 3.8.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : registre serveur, pièces GED, versions approuvées et file d'exceptions. Serveur et portes P0 externes.

## Lot 220 (2026-12-29)
Portes de validation finance et contrôles indépendants préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 219/219, version 3.8.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : enforcement serveur, journal signé, preuves et recette. Serveur et portes P0 externes.

## Lot 221 (2026-12-29)
Modèle trois états immobilier, BFR VEFA et trésorerie préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 220/220, version 3.8.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : posting CGNC, alimentation FK, rapprochement bancaire et snapshots serveur. Serveur et portes P0 externes.

## Lot 222 (2026-12-29)
Rolling forecast, KPI justifiés et valorisation prudente préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 221/221, version 3.9.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : drivers FK, snapshots KPI, seuils société, UAT et porte décisionnelle serveur. Serveur et portes P0 externes.

## Lot 223 (2026-12-29)
Dette, covenants et liquidité programme préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 222/222, version 3.9.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : contrats bancaires signés, tirages/remboursements serveur, alertes consenties et preuves. Serveur et portes P0 externes.

## Lot 224 (2026-12-29)
Optimisation du BFR immobilier préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 223/223, version 3.9.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : alimentation FK, relances consenties, plans fournisseurs approuvés et snapshots serveur. Serveur et portes P0 externes.

## Lot 225 (2026-12-29)
Coût du capital et comparables prudents préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 224/224, version 3.9.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : sources externes datées, revue experte, UAT et porte décisionnelle serveur. Serveur et portes P0 externes.

## Lot 226 (2026-12-29)
Audit modèle, passation et preuves finance préparés localement, patterns finance réécrits sans copie, adaptés Maroc/immobilier, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 225/225, version 4.0.0, push GitHub DIAVICIN- après lot, NON déployés Vercel limite FREE, production NO-GO. Restant : journal signé serveur, preuves PR/UAT/SEC/NFR, recette et archivage probant. Serveur et portes P0 externes.

## Lot 227 (2026-12-30)
Recouvrement et contentieux créances préparés localement, CDC + brainstorm conservés, relances/pénalités/procédures/écritures automatiques ici = 0, tests 226/226, version 4.0.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : envois consentis serveur, avocat/huissier, provisions/posting CGNC, journal signé. Serveur et portes P0 externes.

## Lot 228 (2026-12-30)
Contrôles réglementaires équipements préparés localement, périodicité paramétrée société, CDC + brainstorm conservés, conformités/alertes/commandes/écritures automatiques ici = 0, tests 227/227, version 4.0.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : organismes de contrôle, rapports signés GED, alertes consenties, preuves serveur. Serveur et portes P0 externes.

## Lot 229 (2026-12-30)
Parties communes entretien, gardiennage et nettoyage préparés localement, SLA paramétré société, CDC + brainstorm conservés, paiements/renouvellements/écritures automatiques ici = 0, tests 228/228, version 4.0.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : portail prestataires, pointage terrain, factures/posting, signatures serveur. Serveur et portes P0 externes.

## Lot 230 (2026-12-30)
Parkings, box et caves accessoires préparés localement, attribution anti-double, CDC + brainstorm conservés, ventes/locations/encaissements/écritures automatiques ici = 0, tests 229/229, version 4.1.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : actes signés, conservation foncière, encaissements/posting, portail acquéreur serveur. Serveur et portes P0 externes.

## Lot 231 (2026-12-30)
Visites de commercialisation et rendez-vous prospects préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 230/230, version 4.1.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : agenda serveur, notifications consenties, portail prospect et journal signé. Serveur et portes P0 externes.

## Lot 232 (2026-12-30)
État des lieux locatif entrée et sortie préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 231/231, version 4.1.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : signatures, GED/OCR, dépôt de garantie et posting. Serveur et portes P0 externes.

## Lot 233 (2026-12-30)
Assurances chantier, polices et attestations préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 232/232, version 4.1.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : assureur/courtier, attestations signées GED, sinistres et alertes consenties. Serveur et portes P0 externes.

## Lot 234 (2026-12-30)
Clés et badges d’accès résidence préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 233/233, version 4.2.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : contrôle d’accès physique, journal d’accès, portail résident et révocation. Serveur et portes P0 externes.

## Lot 235 (2026-12-30)
RBAC ABAC serveur enforcement préparés localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 234/234, version 4.2.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : enforcement sur toutes les routes serveur, comptes produits distincts et journal signé. Serveur et portes P0 externes.

## Lot 236 (2026-12-30)
Neon RLS FORCE preuve tenant pack préparés localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 235/235, version 4.2.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : DATABASE_URL en saisie sécurisée, migrations et preuve tenant A/B réelles, restauration RPO/RTO. Serveur et portes P0 externes.

## Lot 237 (2026-12-30)
Admin session revocation MFA preparation préparés localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 236/236, version 4.2.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : admin/session en saisie sécurisée, login réel, enrôlement MFA téléphone et révocation prouvée. Serveur et portes P0 externes.

## Lot 238 (2026-12-30)
Cloudinary GED OCR quarantaine preparation préparés localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 237/237, version 4.3.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : clés Cloudinary en saisie sécurisée, upload signé prouvé, OCR multi-pages validation humaine, antivirus/CNDP. Serveur et portes P0 externes.

## Lot 239 (2026-12-30)
Enforcement routes serveur préparés localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 238/238, version 4.3.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : comptes produits distincts, journal signé, preuves routes réelles. Serveur et portes P0 externes.

## Lot 240 (2026-12-30)
FK modèle 162 préparés localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, migrations/activations/écritures automatiques ici = 0, tests 239/239, version 4.3.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : Neon, migration 162/source de vérité, FK/RLS tenant A/B prouvées. Serveur et portes P0 externes.

## Lot 241 (2026-12-30)
Posting CGNC préparé localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, écritures/postings automatiques ici = 0, tests 240/240, version 4.3.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : plan comptable société, verrou période, posting définitif et journal signé serveur. Serveur et portes P0 externes.

## Lot 242 (2026-12-30)
KPI serveur snapshots seuils préparés localement, éléments restants audit serveur/structurel, CDC + brainstorm conservés, alertes/décisions/écritures automatiques ici = 0, tests 241/241, version 4.4.0, push GitHub DIAVICIN- après lot, NON déployé Vercel (déploiement regroupé programmé 08 h 45, non doublé), production NO-GO. Restant : alimentation FK Neon, seuils société validés, snapshots/alertes serveur et UAT KPI. Serveur et portes P0 externes.

## Lot 243 (2026-12-30)
Journal d'audit chaîné SHA-256 serveur préparé localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 242/242, version 4.4.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : persistance Neon, journal signé et archivage probant. Serveur et portes P0 externes.

## Lot 244 (2026-12-30)
Produits distincts comptes/journaux/interfaces préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 243/243, version 4.4.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : comptes réels, interfaces séparées et journaux serveur. Serveur et portes P0 externes.

## Lot 245 (2026-12-30)
Plan quotidien et travaux de demain 2026-12-31 préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 244/244, version 4.4.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : exécution quotidienne, saisies sécurisées et recette signée. Serveur et portes P0 externes.

## Lot 246 (2026-12-30)
Préparation portes P0 noms seuls préparée localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 245/245, version 4.5.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : saisies sécurisées par Yassine, preuves serveur, recette/ADR. Serveur et portes P0 externes.

Correction lot 243 (2026-12-30) : entrée du journal chaîné conserve tenant/acteur/action/date pour vérification, suite complète relancée sans masque 245/245 verte, version 4.5.0, push GitHub après correction, production NO-GO.


## ROAD-01 — Réconciliation 31/12/2026
Le registre courant est [TODO-MAITRE-DIAVICIN.md](TODO-MAITRE-DIAVICIN.md) ; l'état historique ci-dessus est conservé. ERP-00/00B-C-D, UX-P1, COL-01, ERP-01A/B/C rapprochés avec main 05b1608b, 249/249 suites lors d'ERP-01C, 13 portes P0 ouvertes. Prochain ordre : ERP-01D contrats 288 formulaires / recette DB / CRUD, ERP-02..10 selon dépendances. Aucun déploiement, secret ou donnée réelle. Preview Vercel bloquée connexion personnelle. Postman arrêté.


## ERP-01D-A — Contrats formulaires (31/12/2026)
Plan : inventorier les 288 écrans publics, séparer modes et droits, contrôler champs côté serveur. Effectué : 173 natifs / 3 826 contrôles, 119 contrats génériques Preview préparés, 54 spécialisés refusés, 5 formulaires avec claim lot, 115 brouillons historiques / 1 645 champs sans API. Générateur et matrice [ERP-01D-A-contrats-formulaires.md](ERP-01D-A-contrats-formulaires.md), identifiants historiques non réexportés ; refus champs hors contrat, type/date invalide et listes non cataloguées ; tests ciblés 2/2, suite 250/250. Restant : pilote/migration/recette DB, CRUD spécialisés et édition, intégration UI, preuves réelles, droits historiques. NO-GO, pas de déploiement.


## ERP-01D-B — Recette PostgreSQL Preview (31/12/2026)
Effectué : vérification renforcée des droits effectifs (rôle direct/hérité, RLS effective, privilèges excessifs), harness 12 preuves, garde base jetable et dry-run sans connexion, tests simulés 2/2, suite 251/251. [Plan de preuve](ERP-01D-B-preuve-preview.md). Installation pg offline ENOTCACHED sortie 1 ; aucun lock, serveur ni connexion. Restant : environnement autorisé avec registre, cible DB fictive Yassine, exécution 12 preuves réelles, restore RPO/RTO, aucun déploiement. ERP-01D-A preuve commit cd2faaca9f97.


## ERP-01D-C — Édition brouillons Preview (31/12/2026)
Effectué : PATCH /api/records, relecture verrouillée, version optimiste, seul créateur Brouillon/Rejeté, référence/lot immuables, audit record.update transactionnel, migration trigger préparée ; 119 contrats update préparés, aucun durable prouvé, 54 spécialisés et 115 historiques hors API. Ciblés 3/3, suite 252/252. [Rapport](ERP-01D-C-edition-preview.md). Restant DB/migration/HTTP UI et spécialisée, preuve réelle, seuils et droits métier. ERP-01D-B commit a7f83353070d. Prochain : ERP-02A finance CGNC, période et journal contrôlé, puis ERP-02B. NO-GO.


## ERP-02A — Journal CGNC préparé (31/12/2026)
Effectué : contrats proposition/empreinte, relecture source version/période ouverte/journal/comptes/centimes, validation humaine distincte et second approbateur si politique confirmée, contrepassation ; SQL 6 tables spécialisées FORCE RLS, unicité source/contrepassation, verrou période, équilibre différé et immutabilité. Aucun droit au runtime, aucune route/écriture réelle. Ciblé 1/1, suite 253/253. [Rapport](ERP-02A-journal-cgnc.md). ERP-01D-C commit 43f527dfb78c. Restant : plan comptable/seuils expert, DB/migrations, journal numéroté et posting transactionnel humain prouvé, audit et états. Prochain ERP-02B banque/fiscal/trésorerie. NO-GO.

### ERP-02B — banque, fiscalité et trésorerie
Contrats locaux originaux : import bancaire normalisé avec contrôle des soldes et doublons, rapprochement directionnel et allocations partielles, dossier fiscal avec règles datées approuvées, prévision 13 semaines avec distinction prévision/réalisé et résiduel. Aucune déclaration, écriture ni paiement automatique. Preuve : `tests/erp02b-finance.test.js`, suite 254/254. Sans connexion ni données réelles ; intégration transactionnelle, validation métier et preuve Preview restent ouvertes. Voir `docs/ERP-02B-banque-fiscalite-tresorerie.md`.

### ERP-03A — chaînes commerciales et achats
Contrat serveur local : devis/commande/livraison/facture/règlement et commande/réception/facture/règlement, source/version, tenant/tiers/devise, validation indépendante, allocations par ligne et paiements partiels. Aucun acte automatique. Preuve : `tests/erp03a-trade.test.js`, suite 255/255. Reste intégration, concurrence, référentiels, budget, avoirs, taxes et VEFA dédiés. Voir `docs/ERP-03A-chaines-commerciales-achats.md`.

### ERP-03B — référentiels, offres et engagement
Contrat local maître tiers/articles/tarifs approuvés et versionnés, demande/offres comparables/choix humain, politique datée, budget analytique disponible et engagements/consommation/libération. Preuve : `tests/erp03b-procurement.test.js`, suite 256/256. Reste intégration A/B, DB et verrou atomique, seuils et droits métier à confirmer, avoirs/VEFA spécialisés. Voir `docs/ERP-03B-referentiels-engagement.md`.

### ERP-04 — stocks physiques
Contrat local multi-entrepôts distinct des lots immobiliers : FIFO/CMP explicite, couches, lots/séries, transfert conservatif, entrées/sorties/inventaire, contrôle des versions et de la période. Preuve : `tests/erp04-physical-stock.test.js`, suite 257/257. Reste politique de valorisation approuvée, comptes CGNC, concurrence DB, retours/coûts accessoires/précision fractionnaire et UI. Voir `docs/ERP-04-stock-physique.md`.

### ERP-05A — référentiel immobilier
Contrat local terrain/programme/bâtiment/niveau/unité, identités et versions tenant, proposition de transfert atomique revendication réservation → VEFA sans libération. SQL fermé par défaut préparé (6 tables et version revendication), non exécuté. Preuve : `tests/erp05a-real-estate.test.js`, suite 258/258. Restent validation métier/notaire, migration, route spécialisée transactionnelle, audit, concurrence Preview. Voir `docs/ERP-05A-immobilier-canonique.md`.

### ERP-05B — VEFA/séquestre et chantier
Contrats locaux : dossier/pièces, avenants, échéancier, appels/paiements, séquestre et remboursements rapprochés, marché/situations/retenues/PV/réserves. Aucun acte, taux ou écriture automatique. Preuve : `tests/erp05b-vefa.test.js`, suite 259/259. Restent règles approuvées notaire/expert, GED/DB/banque/posting, acte/livraison/SAV, concurrence et Preview. Voir `docs/ERP-05B-vefa-et-chantier.md`.

### ERP-05C — locatif, syndic et patrimoine
Contrats locaux : bail/mandat, indexation explicitement approuvée, périodes/loyers/charges/paiements, résolution AG et répartition exacte, tickets patrimoine/SAV/HSE avec preuves. Preuve : `tests/erp05c-property-services.test.js`, suite 260/260. Restent périmètre pilote, règles locales, prorata/régularisation/mandats, intégration et preuve Preview. Voir `docs/ERP-05C-locatif-syndic-patrimoine.md`.

### ERP-06A — 192 KPI et snapshots
Contrat synchronisé sur dictionnaire public validé 192/15/21, sources/formulaires approuvés par variable, versions/tenant/période/périmètre, ND ≠ zéro, fraîcheur et seuils, aucune alerte automatique. Correction UI soustraction avec b=0 et substitution justifiée. Preuve : `tests/erp06a-kpi.test.js`, contrôle anti-dérive et suite 261/261. Restent mappings métier exacts des 192, extraction SQL/DB, historique, drill-down, preuve Preview. Voir `docs/ERP-06A-kpi-sources-snapshots.md`.

### ERP-06B — BI et contrôle de gestion
Contrat local restitution snapshots par périmètre, habilitations lecture/export/drill-down, comparaison même mapping, budget/réel/scénarios FP&A, marges et contrôles trois états/BFR/SPI/CPI. Preuve : `tests/erp06b-bi.test.js`, suite 262/262. Restent mappings et données autoritatives, intégration UI, consolidation/eliminations, SQL, recette UAT. Voir `docs/ERP-06B-bi-controle-gestion.md`.

### ERP-07 — RH/paie DIAVICIN
Audit des vues et refus route générique ; contrat habilitations spécialisées par salarié, sans override admin, rapprochement des composants paie approuvés et congés/calendrier validés. Preuve : `tests/erp07-hr.test.js`, suite 263/263. Restent rôles RH/DAF, règles CNSS/AMO/IR expertes, confidentialité durable, DB et Preview. Voir `docs/ERP-07-rh-paie-confidentialite.md`.

### INT-02C — Finance / Lettrage
Consultation partielle par période des lignes postées, tenant, droits lecture seule, montants exacts, état ND sans allocation ni rapprochement certifié. SQL embarqué et test ciblé réussis ; preuve serveur, auxiliaires et validation métier restent ouverts. Voir docs/INT-02-integration-finance.md.

### INT-03B — Référentiels commerciaux
Consultations partielles unités et devises à partir des dernières versions validées ; test SQL A/B positif et test unitaire. Ni nomenclature certifiée ni taux fiscal/change. Voir docs/INT-03-integration-achats.md.

### INT-04B — Disponibilités immobilières
Lecture spécialisée complémentaire d'un formulaire générique, par titre/programme, anomalies et revendications distinctes. Aucun effet métier. Compteurs des 54 spécialisés inchangés. Voir docs/INT-04-integration-immobilier.md.

### INT-06B — RH/Paie
Deux contrôles d'habilitations propres par action, aucune donnée de dossier ni paie. Compteurs de la matrice spécialisés : 15 consultations partielles, 4 habilitations seules, 35 non raccordés. Voir docs/INT-06-integration-rh.md.

### INT-08A — GED/OCR
Deux consultations de métadonnées ; migration de lecture préparée, test SQL embarqué A/B avec fixtures. Aucune lecture de fichier ni validation humaine attestée. Voir docs/ERP-08-ged-copilot-ia.md.

### INT-HIST-02 — Registre 288
Registre généré à partir des sources existantes : 173 natifs et 115 historiques, aucune reproduction des intitulés historiques. Test d'unicité et de non-dérive. Décisions métier et provenance restent ouvertes.

### INT-DB-01 — PostgreSQL distant
Migration 12/12 sur branche fictive, isolation tenant et concurrence SQL prouvées, récupération PITR sur branche séparée ; voir docs/INT-DB-01-PREUVE-POSTGRESQL.md. Preview et preuve complète des portes restent ouvertes.

### INT-SEC-FIN-OCR
Durcissement du rôle, chaîne audit et rollback distants, journal équilibré/refus déséquilibre/immutabilité, moteur OCR réel local sur 3 fixtures. Preuves limitées et aucun GO. Voir docs/INT-SEC-FIN-OCR-PREUVES.md.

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

INT-AUTH04 (01/01/2027) : récupération MFA à codes 128 bits à usage unique; migrations AUTH02/AUTH04 testées sur PostgreSQL FREE isolé `preuve-migrations`, RLS/FORCE RLS, anti-rejeu et concurrence prouvés, sessions précédentes révoquées, limiteur global à empreintes HMAC. Tests ciblés locaux verts. [Preuves](INT-AUTH04-PREUVES.md). Login Preview/téléphone non recettés; 13 P0 ouvertes.
