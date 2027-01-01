# DIAVICIN — lots livrés (push/déploiement après chaque modification)

Règle Yassine (2026-12-28) : continuer et pousser après chaque nouvelle modification.
Dépôt GitHub privé `DIAVICIN` inaccessible à l'intégration (403 création, dépôt absent) :
repli appliqué = déploiement Vercel production après chaque lot, jusqu'à création du dépôt
par Yassine et sélection dans l'installation GitHub App Muse. Aucun secret, aucune donnée
réelle, `production_authorized:false`, Vercel Hobby personnel non commercial.

| Lot | Contenu | Preuve |
|---|---|---|
| 0 | 29 modules / 173 formulaires / 35 postes, ligne grisée, schéma initial | dpl_HYKcAi2xZSwq2RVJq6FaKHUnH93E READY |
| 1 | Auth fail-closed (scrypt, session HMAC HttpOnly/Secure/SameSite Strict, anti-bruteforce), rôles admin/reviewer/editor/viewer + permissions, UI connexion | tests auth OK, dpl_8p3Ce9NzbqhK7zgakiKUbUtouJ8r READY |
| 2 | CRUD local complet (créer/modifier/supprimer, anti-doublon référence), champs spécifiques par formulaire, workflows submit/approve/reject/return/close/cancel, motif obligatoire, séparation des tâches, boîte d'approbation, audit local, échappement HTML, API records fail-closed sans base | tests workflow OK, dpl_8oeVR4UT9DfxJCXufN8nSUiU4Mnp |
| 3 | Policies RLS tenant fail-closed (contexte app.company_id), en-têtes sécurité + CSP stricte, documentation | dpl_DttFR5V5mwJP68R8x4cgPtFNs3pC READY |
| 4 | KPI/BI sur saisies locales (statuts, échéances, TTC validé/total, taux validation, modules actifs), zéro donnée inventée | tests KPI OK, dpl_3R2MVu2pASxFEt3v9Y9ujuaXQ2Pb |
| 5 | OCR revue humaine : extraction champs clés (référence, dates, HT/TVA/TTC, e-mail, téléphone, TF, lot, surface), CIN masquée, SHA-256 fichier, approuver=préremplir / annuler=effacer, zéro écriture auto | tests OCR OK, déployé |
| 6 | Formulaires métier détaillés 29/29 modules (champs typés, listes de choix immobilier Maroc) | tests formdefs OK, dpl_Gx1jre3XfbT1aniJvzrMiAYU2nAF |
| 7 | Recette accessibilité/mobile automatisée (skip link, aria-live, focus visible, cibles 40px, responsive 480px) + docs/RECETTE.md | tests recette OK, ce lot |

## Restant prioritaire
1. Yassine : créer dépôt GitHub privé vide `DIAVICIN` + sélectionner Muse → push snapshot complet, puis push après chaque lot.
2. Neon FREE : `DATABASE_URL` en saisie sécurisée → CRUD serveur durable, migrations, RLS tenant A/B prouvé, sauvegarde restaurée.
3. Compte admin : e-mail + hash mot de passe + `DIAVICIN_SESSION_SECRET` en env chiffrées → login réel, MFA.
4. Cloudinary FREE : clés en saisie sécurisée → GED/OCR avec validation humaine.
5. Recette visuelle mobile par Yassine (docs/RECETTE.md) ; KPI/BI sur données réelles après import par Yassine ; moteur OCR image après Cloudinary.
| 8 | Règle + étapes blocages (docs/REGLE-ET-ETAPES.md), .env.example noms seuls, endpoint /api/gates + badge pré-production NO-GO | tests gates OK, dpl_BNTHpYZ9Qp9cuuHnAn8Cp8b9ZWEL |
| 9 | Couche Neon prête fail-closed (requêtes paramétrées, idempotence, contexte tenant RLS), signature upload Cloudinary fail-closed | tests intégrations OK, dpl_3Yg4hReNe2BsZd35wUUkA3t9wkom |
| 10 | MFA TOTP RFC 6238 + codes de secours hachés, prêts pour enrôlement admin | vecteur RFC OK, dpl_CD449RiYgHaVrRHyK1NYQZtfoVEK |
| 11 | Sauvegarde locale export/import JSON empreinte SHA-256 vérifiée, journal d'audit visible | tests backup OK, dpl_HFGWuhhTQ1MBq6Xxsws7XomjhPty |
| 12 | Tri référence/date/TTC/statut, pagination 50, soumission en lot des brouillons | tests 11/11 OK, dpl_99qgf1kCiBjczajdXmHc6KZR1Xje |
| 13 | Import CSV revue humaine (aperçu, doublons bloquants, approuver/annuler, zéro écriture auto) | tests csvimport OK, dpl_6CzLMHqATtThugxTxAKRTkwG8zZ7 |
| 14 | Agenda/relances échéances (retard/aujourd'hui/7j/30j, texte relance copiable) | tests agenda OK, dpl_CiB8GhJZxVJcCfNzZbTpQ8QUpJSu |
| 15 | Rapport de synthèse par module/statut + impression/PDF | tests report OK, dpl_S6n5nk9FTmKC3F9QDdT6soy6qgf5 |
| 16 | Palette Ctrl+K accent-insensible + favoris formulaires | tests palette OK, dpl_9QFXadSkkpcuYc7krFgZ3jKVGHZZ |
| 17 | Centre d’alertes (retards, validations, rejetés, doublons inter-formulaires, responsable/date manquants) | tests alertes OK, dpl_BM3PLAyVDBDoB7NcqM7bEeziUgMn |
| 18 | Kanban workflows par statut (cartes, TTC par colonne, échéances proches) lecture seule | tests kanban OK, dpl_GmGUWefJ7pUMMFDbpz1atz3F6EFw |
| 19 | Trésorerie prévisionnelle 13 semaines (entrées/sorties classées, inconnu séparé, cumul) | tests trésorerie OK, dpl_DgVT7QqQpyRWTraC4f8izigDL59W |
| 20 | Qualité des données : score, HT/TVA/TTC, dates, montants, e-mail, champs clés | tests qualité OK, dpl_FRTo9CCFv25a23mBCcrcrxmBJ1By |
| 21 | Recherche globale toutes saisies accent-insensible, score référence/libellé | tests search OK, dpl_8uzDEqpuckVSrzMzY8sSnFJMxf2a READY vérifié, SSO 302 |
| 22 | Échéancier VEFA/appels de fonds jalons paramétrables 100 %, centimes exacts, reliquat dernier jalon | tests schedule OK, dpl_7QRcDBFbd7jrxDZqTit14rDjKNVz |
| 23 | Matrice postes × modules 35 postes, accès suggérés à valider par la société | tests roles OK, dpl_7pZUfkhSdGDj3ruewZcvzPZtkSzy |
| 24 | Export global CSV toutes saisies tous modules, échappement RFC 4180 | tests 23/23 OK, dpl_Fz93mHADV4MsEk7tTvYPeuLYNgwa |
| 25 | Anti double-vente : conflits réservation/option/VEFA même Lot/TF, lecture seule | tests stockguard OK, dpl_2yEke5gcA5ixCyVmFhALzzFdBa6M READY, SSO 302 |
| 26 | Comptabilité : aperçu écritures équilibrées HT/TVA/TTC centimes exacts, comptes à valider, zéro écriture auto | tests accounting OK, dpl_QZY1DvpGaw2YBkBBdzwEVaE6NwC3 READY, SSO 302 |
| 27 | Chantier : avancement pondéré, réserves ouvertes/en retard, retenues de garantie | tests chantier OK, dpl_8s918wb9NtzzshxVS3k1HyDCeK1g READY |
| 28 | CRM : pipeline prospects/visites/offres/réservations, conversion, sources, relances en retard | tests 27/27 OK, dpl_D3qfTBTmPNqY9VyoVeHVCi21QCuK READY, SSO 302, version 0.21.0 |
| 29 | RH/Paie : effectif, contrats, congés, masse salariale saisie, échéances en retard | tests hr OK, dpl_5hVD95wPUGN33qpGHtU4cmqB5Mne READY, SSO 302 |
| 30 | Locatif/Syndic : baux, loyers, dépôts, charges copropriété, retards | tests rental OK, dpl_DPSDSS9k8xP2fgzJjTgvfaEr81iC READY, SSO 302 |
| 31 | Achats/Stocks : commandes, réceptions, factures fournisseurs, inventaires, retards | tests procurement OK, dpl_G37eMwbGKdSXta4AgxAuD19qKmnN READY, SSO 302 |
| 32 | Fiscal/Banque : échéances fiscales, rapprochement, trésorerie/instruments, TTC en attente | tests fiscalbank OK, dpl_6V1UtbjRa5HKKMfgSHHtjU2wqb3q READY, SSO 302, version 0.25.0 |
| 33 | Foncier / Projets / Stock : terrains, titres, programmes, lots, retards | tests landstock OK, dpl_ERrKJsCwvYsd2DHYDpBEvNtNRrCA READY, SSO 302 |
| 34 | Ventes VEFA / Actes : réservations, appels de fonds, livraisons, notaire, contentieux ; correctif déploiement SHA-1 (payload E2BIG) + fix classement « Appels de fonds » | tests saleslegal OK, dpl_J1wNZhxfVkdC4HSzHUuKDuCz6D3x READY, SSO 302 |
| 35 | SAV / Qualité : tickets, interventions, garanties, non-conformités, audits | tests savquality OK, dpl_8BqDywTNEc2GvyF4Y5r1pewZc2Ah READY, SSO 302 |
| 36 | GED / Immobilisations / Contrôle : documents OCR, actifs, amortissements, écarts | tests 35/35 OK, dpl_CLt8UYFHaEsGEGhAuWKYwgWcdcdc READY, SSO 302, version 0.29.0 |
| 37 | Direction / BI : objectifs, risques, ratios, budgets vs réel | tests directionbi OK, dpl_5LFMDVZ2YQ3eLc3KEmtmoEeb7PTR READY, SSO 302 |
| 38 | Référentiels / Administration : tiers, sociétés, utilisateurs, paramètres | tests refadmin OK, dpl_DxjJ2WhKGTW1JvdLoHKKqmM2frbu READY, SSO 302 |
| 39 | Workflows / Portails : approbations, délégations, demandes externes | tests flowportals OK, dpl_9UyqscKKP3sbKj5hTzEpYkkSxXZR READY, SSO 302 |
| 40 | SaaS / Supervision : tenants, licences, support, consommation | tests 39/39 OK, dpl_Bz9u7L423GKv7WweHUzipuNCAXJ8 READY, SSO 302, version 0.33.0 |
| 41 | Audit interne / Conformité : risques, audits, journal, sauvegardes | tests auditconform OK, dpl_AhS5yiVabunJuSdwLDWxkzLXxEXB READY, SSO 302 |
| 42 | Juridique / Assurances : contentieux, assurances, CNDP, contrats | tests legalrisk OK, dpl_4yejJF2VQog3zodhGPy8cviuDDVY, SSO 302 |
| 43 | Marketing / Vitrine : prix, offres, vitrine, satisfaction | tests marketing OK, dpl_BSg8ZUm4QBigvf6Dk8QcrBBwis6U, SSO 302 |
| 44 | Logistique / Magasin : mouvements, transferts, alertes, outillage ; fix regex slash détecté par tests, redéployé | tests 43/43 OK, dpl_Bk6BDiiBtDL33nHVMWThsxPGj6L4, SSO 302, version 0.37.0 |
| 45 | Dictionnaire KPI 192 — 15 domaines, 21 champs par KPI | tests 44/44 OK, dpl_Ecahai6tpSHXDb8TeqaseL3G3KpC, version 0.38.0 |
| 46 | Notifications — file de relances (envoi manuel) | tests 45/45 OK, dpl_9XnKZczysPnDWhTcbTWfiuFL7Hpj, version 0.39.0 |
| 47 | Rapprochement bancaire — propositions scorées à valider | tests 46/46 OK, dpl_7r9NHcVWfS4RvbG1xGyNJJu26PVT, version 0.40.0 |
| 48 | Dédoublonnage tiers — groupes suspects à vérifier | tests 47/47 OK, dpl_DyAKcxFy2ro5PTgo2T4M4zbaoJss, version 0.41.0 |
| 49 | Crédits & séquestres — échéanciers paramétrés | tests 48/48 OK, dpl_ZcT7S7Mnb8AUX4CJr4jBfpeVnnFr, version 0.42.0 |
| 50 | Immobilisations — plans d’amortissement paramétrés | tests 49/49 OK, dpl_HDcxeofZwQpmQ8ZDC4k1j8mLFnjF, version 0.43.0 |
| 51 | Paie — simulateur paramétré (à valider) | tests 50/50 OK, dpl_7Sc96CRMqkrZRK2BTp2cpSo29Ed9, version 0.44.0 |
| 52 | Fiscalité TVA — synthèse de préparation | tests 51/51 OK, dpl_8k2DUhx7dhfwokViBg7NbDduitxJ, version 0.45.0 |
| 53 | Planning / Gantt projets — phases et retards | tests 52/52 OK, dpl_7V5eWS2MyDsrhSrLHz5XfbgFmbPV, version 0.46.0 |
| 54 | Budget programme — initial, engagé, facturé, payé | tests 53/53 OK, dpl_58EDSHBwvQm893x491AZwk99V85K, version 0.47.0 |
| 55 | Commissions commerciales — sur encaissé | tests 54/54 OK, dpl_BqDEJvH81R6J6E4Rcr5a7yMuSfFA, version 0.48.0 |
| 56 | SAV — SLA et escalades | tests 55/55 OK, dpl_2pgFmPGp9ALKeYQSg3e7QXivEqzo, version 0.49.0 |
| 57 | Inventaire physique — écarts et valorisation CMP | tests 56/56 OK, dpl_B1EYcB4RDStmQyqRKPqZFK5JC7Z1, version 0.50.0 |
| 58 | Achats — rapprochement 3-way commande/réception/facture | tests 57/57 OK, dpl_D7RjTW2ptcdNDA53MbtmDBfBxG9t, version 0.51.0 |
| 59 | Locatif — indexation, prorata, quittances | tests 58/58 OK, dpl_7pPSC7HkJpbsPWjTATAWejgcWTGE, version 0.52.0 |
| 60 | Syndic — répartition des charges par tantièmes | tests 59/59 OK, dpl_2rBpXer1FkFEdrn9an646sN65jNT, version 0.53.0 |
| 61 | Comptabilité — lettrage proposé à valider | tests 60/60 OK, dpl_AVPx4v2jS7cUiqsWYGTtT4Z7VMsK, version 0.54.0 |
| 62 | Fiscalité — échéancier des obligations | tests 61/61 OK, dpl_FFfm6SWfSwqrgWXxmsp1SmzcgDuF, version 0.55.0 |
| 63 | RH — congés, jours ouvrés et soldes | tests 62/62 OK, dpl_EepguYsYTzESSGPVU53k7ZKnByab, version 0.56.0 |
| 64 | CNDP — registre des traitements et droits | tests 63/63 OK, dpl_2rFKMfRRDkqC5xzvuJkpF9bD6R1J, version 0.57.0 |
| 65 | Portails externes — accès cloisonné et consentements | tests 64/64 OK, dpl_Dk93xTEJMuxiWJWuaoZfMnMNegCQ, version 0.58.0 |
| 66 | SaaS — tenants, licences, quotas | tests 65/65 OK, dpl_8MHKE36vKfVgD7cJvjzvXb6FXt1e, version 0.59.0 |
| 67 | Sauvegarde — rétention et restauration | tests 66/66 OK, dpl_7swS9GQBgscqQEDER7GLxYz8gY25, version 0.60.0 |
| 68 | Supervision exploitation — portes et fraîcheur | tests 67/67 OK, dpl_2mxsDpH9jSRgH1zMRUyTbw8dWVnH, version 0.61.0 |
| 69 | Intégrité des relations — références orphelines | tests 68/68 OK, dpl_HGuKhk47kAEgPg6rzAskMt7ApL2u état à vérifier, version 0.62.0 |
| 70 | GED — registre versions, empreintes et signatures | tests 69/69 OK, dpl_F6DjqVVy9TeNjzBzWvUiN1XFeeLJ état à vérifier, version 0.63.0 |
| 71 | Comptabilité — plan de posting idempotent à valider | tests 70/70 OK, dpl_B25Ju7x3247k3qagtLZzULGUHbVU état à vérifier, version 0.64.0 |
| 72 | BI — fraîcheur et couverture des snapshots | tests 71/71 OK, dpl_AcCK5d2Zz7WyAmFp6YGae6uhq1LR état à vérifier, version 0.65.0 |
| 73 | Recette — matrice de preuves UAT / production | tests 72/72 OK, dpl_F881JtGBctLvjwCijDUjwwenNMxX état à vérifier, version 0.66.0 |
| 74 | Contrôle de gestion — rentabilité programme et scénarios | tests 73/73 OK, dpl_8W55QczcoBbxQ1deTYCJZ2DioNdW état à vérifier, version 0.67.0 |
| 75 | Workflows — SLA, délais et escalades proposées | tests 74/74 OK, dpl_9cPNg2Df7hCCkebeJyM7wmQXR2XH état à vérifier, version 0.68.0 |
| 76 | Administration — revue des accès et séparation des tâches | tests 75/75 OK, dpl_8iZtWVkPo8eVGSjCLmf1xT6aJ3ot READY vérifié API, SSO 302, version 0.69.0 |
| 77 | Stock immobilier — grille des lots par étage | tests 76/76 OK, dpl_2kyTZ9dqnF5Ma3B1SofWSyPKicNA READY vérifié API, SSO 302, version 0.70.0 |
| 78 | Achats — comparatif des offres et budget | tests 77/77 OK, dpl_Hjba5PJqtvXRNsm6GcRJkyHNjBBw READY vérifié API, SSO 302, version 0.71.0 |
| 79 | Chantier — courbe S et pénalités paramétrées | tests 78/78 OK, dpl_C3C2ZhmK9qLEtmpKG5sks53czw4i READY vérifié API, SSO 302, version 0.72.0 |
| 80 | Contrôle de gestion — écarts prix et volume | tests 79/79 OK, dpl_3YeG1zKXb1EZKruyn2e24uLbxHdc READY vérifié API, SSO 302, version 0.73.0 |
| 81 | Foncier — faisabilité, versions de scénarios, marge et stress recettes/coûts | tests 80/80 OK, dpl_BH9LeZrBrkt2AvSfZXXEAgAnTmwN READY vérifié API, SSO 302, version 0.74.0 |
| 82 | VEFA — allocation paiements/séquestre par dossier, solde, impayés, trop-perçus | tests 81/81 OK, dpl_AMFSNVxcMiv27YkwJSV4yft3fJvP READY vérifié API, SSO 302, version 0.75.0 |
| 83 | Stocks — soldes par entrepôt/emplacement, seuils de réapprovisionnement, soldes négatifs ; rendus récents découpés dans app-current.js après E2BIG | tests 82/82 OK, dpl_HuruPY7YXANdDpy2EB2ucZTCkycf READY vérifié API, SSO 302, version 0.76.0 |
| 84 | Qualité HSE — actions correctives, retards, gravité, permis expirés, accidents | tests 83/83 OK, dpl_287VwPq5Kh1CfMxHpmKSnM6XimHf READY vérifié API, SSO 302, version 0.77.0 |
| 85 | Foncier — quotes-parts par titre (total 100 %), servitudes, conditions suspensives en retard, pièces titres manquantes ; plan travaux avant chaque tâche (docs/TRAVAUX-AVANT-CHAQUE-TACHE.md) | tests 84/84 OK, dpl_CkkduR2VbFoJnnRy6WvMesKHfJkg READY vérifié API, SSO 302, version 0.78.0 |
| 86 | Projets — arborescence programme/bâtiment/étage/lot, lots orphelins, bloqueurs de clôture | tests 85/85 OK, dpl_5mg1tUTZDSUD9YyL3hANTs6W9Sos READY vérifié API, SSO 302, version 0.79.0 |
| 87 | CRM — timeline d'activités, relances en retard, dossiers sans responsable, consentements manquants | tests 86/86 OK, dpl_8EdU9pP4pBLRrdkj7sReEFWhJABi READY vérifié API, SSO 302, version 0.80.0 |
| 88 | Banque — relevés, empreinte anti-doublon, lignes non rapprochées, totaux débit/crédit centimes exacts | tests 87/87 OK, dpl_BEaxhB5q7EcSSU1iAc996on4Rfws READY vérifié API, SSO 302, version 0.81.0 |
| 89 | Finance — prévisionnel vs réalisé, écarts défavorables > 10 %, taux de réalisation | tests 88/88 OK, dpl_GyvFRR7KEytnsMy4DEyYTyz92m9t READY vérifié API, SSO 302, version 0.82.0 |
| 90 | Comptabilité — auxiliaires par tiers, axes analytiques, lignes sans axe/tiers, déséquilibre débit/crédit | tests 89/89 OK, dpl_794dw7YY9Q5ebd2tbyjjXVpV59Lp READY vérifié API, SSO 302, version 0.83.0 |
| 91 | Fiscalité — déclarations préparées, prêtes à valider, retards, pièces manquantes, aucun dépôt automatique | tests 90/90 OK, dpl_4VgwPvQ8vrfP4h1EgpUYion7vmN4 READY vérifié API, SSO 302, version 0.84.0 |
| 92 | RH — dossier employé, organigramme (managers, sans manager), dossiers incomplets, contrats échéance proche | tests 91/91 OK, dpl_BQC9pFqE42dgsLyQGb9LdS26nWho READY vérifié API, SSO 302, version 0.85.0 |
| 93 | Atelier formulaires utiles DIAVIFIN adapté — copier-coller DIAVIFIN adapté, aucune donnée confidentielle/secret, validation humaine, zéro écriture automatique | tests 92/92 OK, dpl_DbUV3gdk8k6mLHbebUC9f9PkRrca, SSO vérifié, version 0.86.0 |
| 94 | Module ORO stock immobilier DIAVIFIN adapté — copier-coller DIAVIFIN adapté, aucune donnée confidentielle/secret, validation humaine, zéro écriture automatique | tests 93/93 OK, dpl_FiVUeqQC2YGjyxtvJCquQbGHSkjN, SSO vérifié, version 0.87.0 |
| 95 | Analyse financière ratios DIAVIFIN adapté — copier-coller DIAVIFIN adapté, aucune donnée confidentielle/secret, validation humaine, zéro écriture automatique | tests 94/94 OK, dpl_58itqtMRt87y43mL6SMeNYFkt8qc, SSO vérifié, version 0.88.0 |
| 96 | Grille requêtes et pivot DIAVIFIN adapté — copier-coller DIAVIFIN adapté, aucune donnée confidentielle/secret, validation humaine, zéro écriture automatique | tests 95/95 OK, dpl_7bLD6uT3uYXHdH6DHQVVwtntCEcc, SSO vérifié, version 0.89.0 |
| 97 | Formulaires DIAVIFIN copiés/adaptés familles 01-05 — 35 formulaires / 458 champs, écran recherche/sélection/champs essentiels-détail-expert, brouillon local après clic humain, aucune donnée/secret | tests 96/96 OK, dpl_DQMMRNWwqWk86QQY2fvFLM3pu93C READY vérifié API, SSO 302, version 0.90.0 |
| 98 | Formulaires DIAVIFIN copiés/adaptés familles 06-10 — 19 formulaires / 292 champs, cumul 54 / 750, aucune donnée/secret | tests 97/97 OK, dpl_9KrkGBaDMoiL5MQw7bMwwMNhrfRa READY vérifié API, SSO 302, version 0.91.0 |
| 99 | Formulaires DIAVIFIN copiés/adaptés familles 11-15 — 17 formulaires / 278 champs, cumul 71 / 1 028, aucune donnée/secret | tests 98/98 OK, dpl_DR4mtpYq6zsm91WWuAqJdYMwzegv READY vérifié API, SSO 302, version 0.92.0 |
| 100 | Formulaires DIAVIFIN copiés/adaptés familles 16-20 — 44 formulaires / 617 champs, total exhaustif 115 / 1 645, 20 familles, 447 requis, 470 lecture seule, aucune donnée/secret | tests 99/99 OK, dpl_BT7PH8GHmGG4nE29fZDTD49WP1L3 READY vérifié API, SSO 302, version 0.93.0 |
| 101 | Matching DIAVIFIN adapté — paires uniques montant exact opposé, ambiguïtés, allocations partielles proposées, aucun lettrage automatique, aucune donnée/secret | tests 100/100 OK, dpl_3Gwf7kjntpryvpVYw61F4FXELbFn, SSO 302, version 0.94.0 |
| 102 | Closing DIAVIFIN adapté — checklist bloqueurs, empreinte aperçu, garde période, aucune clôture automatique, aucune donnée/secret | tests 101/101 OK, dpl_HXAP3rk4RMdt71YYDWqHneyzNGGt READY vérifié API, SSO 302, version 0.95.0 |
| 103 | Import center DIAVIFIN adapté — parse CSV, plan requis/doublons/montants centimes exacts, commit plan seulement, aucune donnée/secret | tests 102/102 OK, dpl_G1HL9QriuVhauWgcVzukQ3e9HjWy READY vérifié API, SSO 302, version 0.96.0 |
| 104 | Budget builder DIAVIFIN adapté — distribution poids centimes exacts, mensuel 12 périodes, consolidation axes, brouillons plan seulement, aucune donnée/secret | tests 103/103 OK, dpl_7VvBq93yv94kjcmg8sEQ5D2323TB READY vérifié API, SSO 302, version 0.97.0 |
| 105 | Structure conventionnée CDC — 3 produits, 3 couches, IMM-01→15, CORE-01→14, navigation 10, maturité, cycle minimal ; audit docs/AUDIT-STRUCTURE-CDC.md, 29/29 modules reclassés | tests 104/104 OK, dpl_3ZqiaDr2NU3P4UBWxsw4xZxj2YqX READY vérifié API, SSO 302, version 0.98.0 |
| 106 | Navigation regroupée 10 entrées CDC — menu par Accueil/Référentiels/Gestion commerciale/Achats/Opérations/Immobilier/Finance/Documents et workflows/Analyse/Administration, codes IMM/CORE affichés | tests 105/105 OK, dpl_DSHk9BJVz4MaPEjmhVifEvhbdDu6 READY vérifié API, SSO 302, version 0.99.0 |
| 107 | Fiche commune 9 blocs + statuts document financier CDC — complétude contrôlée, transitions autorisées, aucune transition automatique | tests 106/106 OK, dpl_7CQqm3HT2TLg1P8LYFXjjVkxZVcj READY vérifié API, SSO 302, version 1.0.0 |
| 108 | Fiche spécification écran 13 rubriques CDC générée pour 173 formulaires — code + tests prêts, déploiement BLOQUÉ limite Vercel FREE 100 déploiements/jour (402 api-deployments-free-per-day, retry 24 h), aucun paiement ; alias reste lot 107 READY, état déploiement local corrigé pour renvoyer les fichiers modifiés | tests 107/107 OK, version 1.1.0, déploiement à relancer après fenêtre FREE |
| 109 | Gabarits liste/fiche différenciés par les 10 entrées navigation CDC, fiche programme 9 groupes, pièce financière 6 blocs — lot local regroupé, déploiement en attente fenêtre Vercel FREE (limite 100/jour lot 108, retry 24 h), aucun paiement | tests 108/108 OK, version 1.2.0 (regroupée 109-112), NON déployé |
| 110 | Entités conceptuelles 13 domaines CDC §6.4, relations structurantes, identifiant stable unique — lot local regroupé | tests 109/109 OK, NON déployé |
| 111 | Trois modèles SQL distingués CDC §6.5 : pilote 19 / normalisé 162 tables 20 schémas / ORO 15, mapping restant — lot local regroupé | tests 110/110 OK, NON déployé |
| 112 | Séparation 3 produits Business/SaaS Administration/Portails : périmètres autorisés/refusés, refus par défaut fail-closed — lot local regroupé, un seul déploiement 108-112 quand fenêtre FREE ouverte : `node tools/deploy-vercel.mjs lots108-112-structure-cdc` puis vérifier READY/SSO | tests 111/111 OK, version 1.2.0, NON déployé, production NO-GO |
| 113 | RBAC + ABAC local fail-closed — rôles×actions, tenant/société/statut/seuil/séparation des tâches/portail/SaaS, refus par défaut — lot local regroupé limite Vercel FREE, NON déployé | tests 112/112 OK, version 1.3.0 (regroupée 113-116) |
| 114 | Recette par fiche écran — 8 critères × 173 formulaires, signé = 0 aucune signature inventée, plan seulement — lot local regroupé | tests 113/113 OK, NON déployé |
| 115 | Preuves PR/UAT/SEC/NFR + portes P0 — production_authorized false tant que porte ouverte — lot local regroupé | tests 114/114 OK, NON déployé |
| 116 | Cartographie modèles SQL / source de vérité unique — 7 vagues migration, migrés prouvés = 0 — lot local regroupé, déploiement unique 108-116 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-116-structure-cdc` puis READY/SSO | tests 115/115 OK, version 1.3.0, NON déployé, production NO-GO |
| 117 | Paie — bulletins préparés brut/primes/retenues/avances/net centimes exacts, incomplets signalés, aucun paiement/déclaration automatique — lot local regroupé limite Vercel FREE, NON déployé | tests 116/116 OK, version 1.4.0 (regroupée 117-120) |
| 118 | Locatif — relevés propriétaires loyers/charges/honoraires paramétrés/net, impayés séparés — lot local regroupé | tests 117/117 OK, NON déployé |
| 119 | Syndic — votes AG tantièmes/présents/pour/contre/abstention, quorum/majorité paramétrés seulement, aucune décision automatique — lot local regroupé | tests 118/118 OK, NON déployé |
| 120 | SAV — planning/GMAO préventive, retards, conflits intervenant/date, charge — lot local regroupé, déploiement unique 108-120 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-120-restants` puis READY/SSO | tests 119/119 OK, version 1.4.0, NON déployé, production NO-GO |
| 121 | Documents — rétention/archivage préparés, échéances revue, gels juridiques, aucune suppression automatique ni durée légale inventée — lot local regroupé limite Vercel FREE, NON déployé | tests 120/120 OK, version 1.5.0 (regroupée 121-124) |
| 122 | BI — constructeur de rapports préparé en plan, incomplets, dimensions, TTC centimes exacts — lot local regroupé | tests 121/121 OK, NON déployé |
| 123 | Référentiels — tarifs versionnés centimes exacts, chevauchements/sans date, aucune application automatique — lot local regroupé | tests 122/122 OK, NON déployé |
| 124 | Workflows — seuils d'approbation paramétrés société, niveaux proposés, auto-validations suspectes, aucune approbation automatique — lot local regroupé, déploiement unique 108-124 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-124-restants` puis READY/SSO | tests 123/123 OK, version 1.5.0, NON déployé, production NO-GO |
| 125 | Revue complète avant suite — structure CDC, catalogue 29/173/35, formulaires DIAVIFIN 115/1 645, lots 0-124 testés/revus ; bugs corrigés favoris comptés comme saisies, permission transition API/locale, sauvegarde brouillons DIAVIFIN + restauration remplaçante, CSV anti-formules, pagination navigable, soumission filtrée, portes configuré≠prouvé, schéma SQL tenant durci ; points 126-130 préparés docs/REVUE-AVANT-SUITE-125.md — lot local regroupé limite Vercel FREE, NON déployé | tests 124/124 OK, version 1.5.1, déploiement unique 108-125 dès fenêtre FREE, production NO-GO |
| 126 | Portails — demandes externes préparées, dossier lié/consentement obligatoires, retards/pièces manquantes, aucune notification ni accès externe automatique — lot local regroupé limite Vercel FREE, NON déployé | tests 125/125 OK, version 1.6.0 (regroupée 126-130) |
| 127 | SaaS — facturation préparée prorata centimes exacts, taxes paramétrées, impayés/incomplets, aucune facture/prélèvement automatique — lot local regroupé | tests 126/126 OK, NON déployé |
| 128 | Immobilisations — cessions préparées VNC/prix/plus-moins-value centimes exacts, pièces/approbations manquantes, aucune écriture automatique — lot local regroupé | tests 127/127 OK, NON déployé |
| 129 | Contrôle de gestion — scénarios versionnés, écarts scénario/réel centimes exacts, propriétaire/hypothèses/validation manquants, aucune décision automatique — lot local regroupé | tests 128/128 OK, NON déployé |
| 130 | Performance/accessibilité — audit local sections/scripts/aria-live/skip link/labels/img sans alt, mesure render, recette signée = 0, aucun cache sans preuve — lot local regroupé, déploiement unique 108-130 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-130-restants` puis READY/SSO | tests 129/129 OK, version 1.6.0, NON déployé, production NO-GO |
| 131 | Direction — consolidation multi-sociétés préparée, éliminations saisies seulement, aucune validation automatique — lot local regroupé limite Vercel FREE, NON déployé | tests 130/130 OK, version 1.7.0 (regroupée 131-134) |
| 132 | Stock immobilier — historique statuts et vitrine opt-in explicite préparés, aucune publication automatique — lot local regroupé | tests 131/131 OK, NON déployé |
| 133 | Ventes/VEFA — remboursements/désistements préparés centimes exacts, retenues paramétrées, aucun paiement automatique — lot local regroupé | tests 132/132 OK, NON déployé |
| 134 | Chantier — marchés/avenants/quantités préparés centimes exacts, avenants sans approbation signalés — lot local regroupé, déploiement unique 108-134 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-134-restants` puis READY/SSO | tests 133/133 OK, version 1.7.0, NON déployé, production NO-GO |
| 135 | Achats — engagements, budget disponible et retenues de garantie préparés centimes exacts, dépassements signalés — lot local regroupé limite Vercel FREE, NON déployé | tests 134/134 OK, version 1.8.0 (regroupée 135-138) |
| 136 | Stocks — lots/séries et valorisation CMP/FIFO paramétrée préparée, négatifs/sans lot signalés — lot local regroupé | tests 135/135 OK, NON déployé |
| 137 | Finance — limites de paiement et déblocage séquestre préparés, dépassements/conditions manquantes, aucun déblocage automatique — lot local regroupé | tests 136/136 OK, NON déployé |
| 138 | Comptabilité — périodes et états de synthèse préparés, déséquilibres/pièces manquantes, aucune clôture automatique — lot local regroupé, déploiement unique 108-138 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-138-restants` puis READY/SSO | tests 137/137 OK, version 1.8.0, NON déployé, production NO-GO |
| 139 | KPI validés par Yassine 2026-12-29 — dictionnaire 192/192 validé, définitions/formules/numérateur/dénominateur/unité/sens/source/propriétaire/validateur/test complétés, seuils à paramétrer société — lot local regroupé limite Vercel FREE, NON déployé | tests 138/138 OK, version 1.9.0 (regroupée 139-142) |
| 140 | Formulaires KPI — 192 formulaires, période/société/périmètre/variables/cible/seuils paramétrés/source/responsable/validateur/commentaire, enregistrement local après vérification humaine — lot local regroupé | tests 139/139 OK, NON déployé |
| 141 | Moteur formules KPI — taux/ratio/moyenne/écart/somme/compte, substitution, résultat, justification, source, nd motivé variable manquante/dénominateur nul, tableau filtrable formules visibles — lot local regroupé | tests 140/140 OK, NON déployé |
| 142 | Historique/export KPI — mesures par période, variation précédente, CSV dictionnaire/formules/mesures anti-formules, contrôle 192 formulaires/formules/justifications, aucune alerte/décision automatique — lot local regroupé, déploiement unique 108-142 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-142-kpi-valides` puis READY/SSO | tests 141/141 OK, version 1.9.0, NON déployé, production NO-GO |
| 143 | Reprise CDC conventionnée + brainstorm conservé — matrice 13 éléments CDC / 6 ajouts brainstorm, origine/maturité TEST-LOCAL/preuve/écart, supprimés = 0 — lot local regroupé limite Vercel FREE, NON déployé | tests 142/142 OK, version 2.0.0 (regroupée 143-146) |
| 144 | Roadmap CDC L0-L8 + backlogs DIAV 19 (13 P0) / BI 12 traçables — portes, preuves locales, fermés prouvés = 0 — lot local regroupé | tests 143/143 OK, NON déployé |
| 145 | Recette CDC complète préparée — 10 scénarios immobiliers + 18 UAT KPI + 6 SEC + 12 NFR = 46, signés = 0, aucune preuve inventée — lot local regroupé | tests 144/144 OK, NON déployé |
| 146 | Architecture/API/jobs/migration/réversibilité/ADR — API 7, jobs 6, migration 8, ADR 9 (4 décidées brainstorm/Yassine, 5 ouvertes), connecteurs activés = 0 — lot local regroupé, déploiement unique 108-146 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-146-cdc-brainstorm` puis READY/SSO | tests 145/145 OK, version 2.0.0, NON déployé, production NO-GO |
| 147 | Contrats API/OpenAPI CDC préparés — 7 groupes Business/SaaS/Portails/transverse, permissions, pagination bornée, erreurs, idempotence, ETag, endpoints activés = 0 — lot local regroupé limite Vercel FREE, NON déployé | tests 146/149 OK, version 2.1.0 (regroupée 147-150) |
| 148 | Jobs/observabilité/alertes CDC préparés — 6 files OCR/import/GED/notifications/BI/sync, retry/dead-letter, métriques, workers/envois automatiques = 0 — lot local regroupé | tests 147/149 OK, NON déployé |
| 149 | Migration dry-run/réconciliation/réversibilité CDC préparée — 7 étapes, portes bloquantes, migrés prouvés/migrations lancées/signés = 0 — lot local regroupé | tests 148/149 OK, NON déployé |
| 150 | Dossiers ADR ouvertes préparés — ADR-001→004 décidées brainstorm/Yassine conservées, ADR-005→009 options/critères/preuves/décideurs, fermées ici/connecteurs = 0 — lot local regroupé, déploiement unique 108-150 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-150-cdc-brainstorm` puis READY/SSO | tests 149/149 OK, version 2.1.0, NON déployé, production NO-GO |
| 151 | Cycles métier bout en bout CDC préparés — foncier 7, programme 8, VEFA 11, locatif, syndic, transversal, transitions serveur prouvées = 0 — lot local regroupé limite Vercel FREE, NON déployé | tests 150/153 OK, version 2.2.0 (regroupée 151-154) |
| 152 | Règles intégrité/sécurité SaaS/GED-OCR/KPI CDC préparées — preuves serveur/secrets activés = 0 — lot local regroupé | tests 151/153 OK, NON déployé |
| 153 | Environnements/release/continuité/support préparés — déploiements/restaurations prouvés ici = 0 — lot local regroupé | tests 152/153 OK, NON déployé |
| 154 | Registre risques/contradictions/décisions CDC préparé — fermés/tranchées ici = 0 — lot local regroupé, déploiement unique 108-154 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-154-cdc-brainstorm` puis READY/SSO | tests 153/153 OK, version 2.2.0, NON déployé, production NO-GO |
| 155 | Glossaire métier FR CDC préparé — termes/synonymes/source, aucune définition réglementaire inventée — lot local regroupé limite Vercel FREE, NON déployé | tests 154/157 OK, version 2.3.0 (regroupée 155-158) |
| 156 | Cycle de vie des données/droits préparé — classification/finalité/rétention/gel, aucune suppression/export automatique — lot local regroupé | tests 155/157 OK, NON déployé |
| 157 | Formation/prise en main par poste préparée — parcours/exercices sans données, signés = 0 — lot local regroupé | tests 156/157 OK, NON déployé |
| 158 | Support/incidents/changements préparés — triage/escalade/rollback, SLA paramétrés, aucun ticket/envoi automatique — lot local regroupé, déploiement unique 108-158 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-158-cdc-brainstorm` puis READY/SSO | tests 157/157 OK, version 2.3.0, NON déployé, production NO-GO |
| 159 | Conventions nommage/codes CDC préparées — produits/couches/modules/formulaires/entités/API/jobs/fichiers, aucun renommage automatique — lot local regroupé limite Vercel FREE, NON déployé | tests 158/161 OK, version 2.4.0 (regroupée 159-162) |
| 160 | Paramètres société/versionnage préparés — métier/finance/KPI/workflows saisis-validés, aucun taux/seuil inventé — lot local regroupé | tests 159/161 OK, NON déployé |
| 161 | Contrats échange import/export préparés — CSV/JSON/PDF schémas/empreintes/contrôles, aucun import/export/envoi automatique — lot local regroupé | tests 160/161 OK, NON déployé |
| 162 | Langues FR/EN/AR/accessibilité préparées — français actuel, EN/AR/RTL activés/signés ici = 0 — lot local regroupé, déploiement unique 108-162 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-162-cdc-brainstorm` puis READY/SSO | tests 161/161 OK, version 2.4.0, NON déployé, production NO-GO |

| 163 | Audit/traçabilité CDC préparés — journaux métier/sécurité/intégrations/export, aucun secret journalisé — lot local regroupé limite Vercel FREE, NON déployé | tests 162/165 OK, version 2.5.0 (regroupée 163-166) |
| 164 | Notifications/consentements CDC préparés — canaux/modèles/relances/preuves, aucun envoi automatique — lot local regroupé | tests 163/165 OK, NON déployé |
| 165 | Documents/signatures CDC préparés — versions/pièces/vérification, CIN masquée, aucune signature automatique — lot local regroupé | tests 164/165 OK, NON déployé |
| 166 | Déploiement regroupé/portes release CDC préparés — fenêtre FREE unique 108-166, recette signée=0 ici, P0/NO-GO — lot local regroupé, déploiement unique dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-166-cdc-brainstorm` puis READY/SSO | tests 165/165 OK, version 2.5.0, NON déployé, production NO-GO |
| 167 | Sécurité sessions/appareils fail-closed CDC préparée — âge/inactivité/MFA admin-reviewer/appareil approuvé, refus par défaut — lot local regroupé limite Vercel FREE, NON déployé | tests 166/169 OK, version 2.6.0 (regroupée 167-170) |
| 168 | Sauvegarde/restauration drill CDC préparé — manifeste SHA-256, tenant, restauration isolée, score, aucune restauration auto — lot local, NON déployé | tests 167/169 OK, version 2.6.0 |
| 169 | Contrats API validation CDC préparée — tenant, Idempotency-Key, pagination bornée, ETag, endpoints activés=0 — lot local, NON déployé | tests 168/169 OK, version 2.6.0 |
| 170 | Recette mobile/accessibilité grille signable CDC préparée — mobile/clavier/zoom/contraste/rôles/KPI/OCR, signé=0 ici — lot local, déploiement unique lots 108-170 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-170-cdc-brainstorm` puis READY/SSO | tests 169/169 OK, version 2.6.0, NON déployé, production NO-GO |
| 171 | API rate-limit/anti-abus CDC préparés — quotas tenant/utilisateur/IP, rafale, 429 Retry-After, fail-closed — lot local regroupé limite Vercel FREE, NON déployé | tests 170/173 OK, version 2.7.0 (regroupée 171-174) |
| 172 | Preuve RLS tenant A/B CDC préparée — contexte obligatoire, lectures/écritures croisées refusées, prouvé ici=0 — lot local, NON déployé | tests 171/173 OK, version 2.7.0 |
| 173 | OCR image multi-pages revue humaine CDC préparée — ordre/SHA-256 doublon/erreur/confiance/CIN masquée, zéro écriture auto — lot local, NON déployé | tests 172/173 OK, version 2.7.0 |
| 174 | Snapshots KPI/cycle alerte CDC préparés — formule/justification/seuil société/fraîcheur, alerte proposée seulement — lot local, déploiement unique lots 108-174 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-174-cdc-brainstorm` puis READY/SSO | tests 173/173 OK, version 2.7.0, NON déployé, production NO-GO |
| 175 | Concurrence optimiste/verrous métier CDC préparés — version/ETag, statut verrouillé, ressource occupée, 409 proposé — lot local regroupé limite Vercel FREE, NON déployé | tests 174/177 OK, version 2.8.0 (regroupée 175-178) |
| 176 | Idempotence écritures critiques CDC préparée — clé/empreinte, rejeu, conflit payload — lot local, NON déployé | tests 175/177 OK, version 2.8.0 |
| 177 | Outbox transactionnel/jobs durables CDC préparés — retry borné, dead-letter, corrélation sans secret, envois=0 — lot local, NON déployé | tests 176/177 OK, version 2.8.0 |
| 178 | Provisioning tenant/séparation produits CDC préparés — Business/SaaS/Portails distincts, comptes créés=0 — lot local, déploiement unique lots 108-178 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-178-cdc-brainstorm` puis READY/SSO | tests 177/177 OK, version 2.8.0, NON déployé, production NO-GO |
| 179 | Feature flags/déploiement progressif tenant CDC préparés — pourcentage borné, approbation, expiration, kill-switch, actifs=0 — lot local regroupé limite Vercel FREE, NON déployé | tests 178/181 OK, version 2.9.0 (regroupée 179-182) |
| 180 | Webhooks signés/anti-replay CDC préparés — HTTPS, signature, fenêtre, référence secret seulement, envois=0 — lot local, NON déployé | tests 179/181 OK, version 2.9.0 |
| 181 | Indexation recherche tenant CDC préparée — liste blanche champs, masquage, rétention paramétrée, indexés=0 — lot local, NON déployé | tests 180/181 OK, version 2.9.0 |
| 182 | Portabilité/export-suppression tenant CDC préparée — périmètre, format, approbation, gel juridique, exports/suppressions=0 — lot local, déploiement unique lots 108-182 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-182-cdc-brainstorm` puis READY/SSO | tests 181/181 OK, version 2.9.0, NON déployé, production NO-GO |
| 183 | Chiffrement/rotation clés CDC préparés — HTTPS, repos, référence de clé seulement, rotation paramétrée, clés activées=0 — lot local regroupé limite Vercel FREE, NON déployé | tests 182/185 OK, version 3.0.0 (regroupée 183-186) |
| 184 | Antivirus/quarantaine GED CDC préparés — SHA-256, type/taille bornés, suspect/inconnu en quarantaine, scannés/supprimés=0 — lot local, NON déployé | tests 183/185 OK, version 3.0.0 |
| 185 | Quotas FREE/anti-dépassement CDC préparés — compteurs plafonds, coût cible 0 MAD, achat payant refusé sans décision, achetés=0 — lot local, NON déployé | tests 184/185 OK, version 3.0.0 |
| 186 | Reprise incident tabletop CDC préparée — scénario/rôles/RPO-RTO paramétrés/restauration isolée, exercés/restaurés=0 — lot local, déploiement unique lots 108-186 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-186-cdc-brainstorm` puis READY/SSO | tests 185/185 OK, version 3.0.0, NON déployé, production NO-GO |
| 187 | Dépendances/SBOM/licences CDC préparés — inventaire, licence, vulnérabilité critique bloquante, source HTTPS, installés/mis à jour=0 — lot local regroupé limite Vercel FREE, NON déployé | tests 186/189 OK, version 3.1.0 (regroupée 187-190) |
| 188 | Budgets performance/charge CDC préparés — p95 paramétré société, cible production refusée, isolé/synthétique, tests de charge lancés=0 — lot local, NON déployé | tests 187/189 OK, version 3.1.0 |
| 189 | Journal décisions/approbations CDC préparé — options/décideur/preuves/réversibilité, rétroactif refusé, décidés/signés=0 — lot local, NON déployé | tests 188/189 OK, version 3.1.0 |
| 190 | Pilote MVP/go-no-go CDC préparés — périmètre borné, données réelles refusées avant P0, critères/rollback, pilotes lancés=0 — lot local, déploiement unique lots 108-190 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-190-cdc-brainstorm` puis READY/SSO | tests 189/189 OK, version 3.1.0, NON déployé, production NO-GO |
| 191 | Design system/accessibilité CDC préparés — tokens/composants/contraste/focus/mobile/RTL, signés=0 — lot local regroupé limite Vercel FREE, NON déployé | tests 190/193 OK, version 3.2.0 (regroupée 191-194) |
| 192 | Hors ligne/synchronisation CDC préparés — file bornée/conflits/idempotence, synchronisés=0 — lot local, NON déployé | tests 191/193 OK, version 3.2.0 |
| 193 | Fichiers bancaires/intégrations CDC préparés — formats/empreinte/doublons/rapprochement proposé, envois=0 — lot local, NON déployé | tests 192/193 OK, version 3.2.0 |
| 194 | Gouvernance OCR/IA CDC préparée — modèle/confiance/revue humaine/CIN masquée, décisions automatiques=0 — lot local, déploiement unique lots 108-194 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-194-cdc-brainstorm` puis READY/SSO | tests 193/193 OK, version 3.2.0, NON déployé, production NO-GO |
| 195 | Numérotation pièces/séquences tenant CDC préparées — périmètre, attribution après validation, trou/doublon, annulation tracée — lot local regroupé limite Vercel FREE, NON déployé | tests 194/197 OK, version 3.3.0 (regroupée 195-198) |
| 196 | Calendrier ouvrable société CDC préparé — jours/fériés validés société, échéances, aucun calendrier inventé — lot local, NON déployé | tests 195/197 OK, version 3.3.0 |
| 197 | Gabarits impression/PDF versionnés CDC préparés — variables liste blanche, aperçu/revue, sensibles masquées — lot local, NON déployé | tests 196/197 OK, version 3.3.0 |
| 198 | Archivage probant/chaîne conservation CDC préparés — SHA-256, horodatage, accès tracés, destruction approuvée hors gel — lot local, déploiement unique lots 108-198 dès fenêtre FREE : `node tools/deploy-vercel.mjs lots108-198-cdc-brainstorm` puis READY/SSO | tests 197/197 OK, version 3.3.0, NON déployé, production NO-GO |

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

## Déploiement regroupé lots 108-242 (2026-12-30 08 h 48 Africa/Casablanca)
Fenêtre Vercel FREE rouverte, aucun paiement. L'outil `tools/deploy-vercel.mjs` a d'abord échoué en E2BIG (payload des 141 fichiers modifiés trop gros pour argv, aucun déploiement créé) : upload incrémental en 6 déploiements preview de staging (fichiers modifiés seulement, état local corrigé après chaque succès), puis UN déploiement production final référençant les 246 fichiers par SHA, libellé `lots108-242-cdc-brainstorm`. Déploiement `dpl_HTp1pvRUUhz3PPy5gZP9V3ns8HiY` READY, alias `diavicin.vercel.app` assigné, SSO 302 vérifié sur l'alias et l'URL de déploiement. Version 4.4.0, tests 241/241 relancés verts avant déploiement, aucune donnée réelle, `production_authorized:false`, production réelle toujours NO-GO (portes P0 inchangées).

## Lot 243 (2026-12-30)
Journal d'audit chaîné SHA-256 serveur préparé localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 242/242, version 4.4.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : persistance Neon, journal signé et archivage probant. Serveur et portes P0 externes.

## Lot 244 (2026-12-30)
Produits distincts comptes/journaux/interfaces préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 243/243, version 4.4.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : comptes réels, interfaces séparées et journaux serveur. Serveur et portes P0 externes.

## Lot 245 (2026-12-30)
Plan quotidien et travaux de demain 2026-12-31 préparés localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 244/244, version 4.4.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : exécution quotidienne, saisies sécurisées et recette signée. Serveur et portes P0 externes.

## Lot 246 (2026-12-30)
Préparation portes P0 noms seuls préparée localement, CDC + brainstorm conservés, activations/décisions/écritures automatiques ici = 0, tests 245/245, version 4.5.0, push GitHub DIAVICIN- après lot, déploiement regroupé FREE après lots 243-246 si quota, production NO-GO. Restant : saisies sécurisées par Yassine, preuves serveur, recette/ADR. Serveur et portes P0 externes.

Correction lot 243 (2026-12-30) : entrée du journal chaîné conserve tenant/acteur/action/date pour vérification, suite complète relancée sans masque 245/245 verte, version 4.5.0, push GitHub après correction, production NO-GO.

## Déploiement regroupé lots 243-246 (2026-12-30)
Vercel FREE, aucun paiement, déploiement `dpl_FSsQLgej2kFg7W24NkwWpiYwdFpX` READY, alias https://diavicin.vercel.app SSO 302 vérifié. Version 4.5.0, tests 245/245 verts, aucune donnée réelle, `production_authorized:false`, production NO-GO. Plan quotidien/demain : docs/PLAN-QUOTIDIEN-DEMAIN.md.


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

INT-AUTH03 : sessions personnelles, tests A/B et recette navigateur fictive. [Preuves](INT-AUTH03-PREUVES.md), [to-do restante](TODO-RESTANT-FINALISATION.md).

### INT-AUTH04 — Récupération MFA (01/01/2027)
Codes de récupération 128 bits hachés, émission authentifiée affichée une seule fois, consommation atomique à usage unique, révocation de toutes les sessions précédentes, limiteur PostgreSQL par empreinte HMAC et journal d'événements sans facteur. RLS/FORCE RLS sur les trois tables. Tests Node ciblés verts; PostgreSQL FREE réel sur `preuve-migrations` : concurrent A/B, replay, contexte absent, fenêtre du limiteur, révocation. [Preuves](INT-AUTH04-PREUVES.md). Suite complète locale non relancée faute de paquet PGlite en cache; 13 P0 ouvertes, Production NO-GO.
