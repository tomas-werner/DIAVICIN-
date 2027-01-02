# DIAVICIN — To-do restante, ordre de finalisation

État au 2 janvier 2027. Reprise à partir de `084cf50ac68b`. Données fictives, FREE uniquement, production NO-GO. **0/13 portes P0 fermées.** Les cases ouvertes incluent les parcours partiellement implémentés. [Architecture et preuves](ARCHITECTURE-REPRISE.md).

## A. Travaux autonomes (code, tests, preuves locales)

- [x] INT-AUTH03 : gestion personnelle des sessions actives et révocation des autres sessions, sous identité et RLS ; aucun droit supplémentaire sur les autres sujets.
- [x] AUTH04 : récupération MFA avec codes à usage unique de 128 bits hachés, consommation atomique et anti-rejeu, révocation des sessions, limitation PostgreSQL des tentatives par empreinte HMAC, audit sans facteur secret. API Preview + écran de secours ajoutés. Tests ciblés verts et preuve PostgreSQL FREE réelle sur `preuve-migrations` (RLS, isolation, consommation concurrente, limiteur). Détail : [INT-AUTH04](INT-AUTH04-PREUVES.md). La recette login téléphone/Preview reste ouverte; les 13 P0 ne sont pas fermées.
- [~] FIN01 — Posting fictif via validation distincte, déclencheur propriétaire NOLOGIN sans BYPASSRLS, contrepassation et clôture, six consultations contrôlées. Test natif PostgreSQL et suite npm test 317/317 réussis. Reste — Plan CGNC, allocations de lettrage, certification des états et Preview distante à valider. DATA01 a ensuite confirmé posting, contrepassation et clôture fictifs persistants sur Neon via SET LOCAL ROLE. Aucun compte réglementaire ni donnée réelle.
- [~] REF01 — Rapprochement persistant versionné des tiers, articles et tarifs historiques, qualité, unité, dates et dépendances contrôlées, sans modifier les anciens tarifs. PostgreSQL natif et 318/318 commandes de la suite complète réussis. Reste — Correspondances historiques réelles et Preview métier à accepter, aucune donnée réelle importée.
- [~] ADM01 — Révocation des administrateurs par deux autres administrateurs avec MFA, garde SQL conservant deux administrateurs, contrôle des sessions et isolation. PostgreSQL natif et 319/319 commandes réussis. Compte Vercel Hobby confirmé, dernière Preview observée sur ancien SHA. Reste — Provisionnement et changement de rôles synchronisés avec la configuration d’authentification sécurisée, recette distante après réconciliation des migrations.
- [~] WF01 — File interne et accusé de lecture personnel persistant et idempotent, accessible depuis Relances et Notifications, contrôlé en PostgreSQL natif. 320/320 commandes de la suite complète réussies. Reste — Recette distante des circuits, aucun envoi externe activé.
- [~] PORT02 — Rattachement des quatre types de dossiers à une fiche validée, version et référence exacte, sujet autorisé et deux administrateurs distincts. Création atomique, consultation, demande, retrait et refus intersociété vérifiés sur PostgreSQL natif. Suite complète 321/321. Reste — Correspondances réelles à approuver, comptes portail sécurisés et recette distante. Aucun dossier réel.
- [~] SAAS02 — Affichage consommation déclarée, limite, places restantes, dépassement. Garde transactionnelle SQL contre activation hors quota ou abonnement concurrent, contrôle du prix nul. PostgreSQL natif et 322/322 commandes réussis. Reste — Usage et quotas réels de la plateforme à mesurer sur Preview configurée. Données simulées, aucun provisionnement ni paiement.
- [~] HR03 — Habilitations RH synthétiques versionnées sous double contrôle MFA, révocation persistante, refus inter-tenant et protection des identifiants. PostgreSQL natif, suite complète 323/323. Reste — Validation des règles de paie et CGNC, configuration des identités et habilitations réelles, recette Preview. Aucun calcul réglementaire.
- [~] GED03 — Dépôt PDF synthétique versionné dans PostgreSQL privé FORCE RLS sous double contrôle administrateur, octets et SHA-256 vérifiés, lecture limitée aux sujets autorisés, extraction PDF.js et OCR local relié au formulaire, classement après revue. PostgreSQL natif, moteur OCR et build réussis, suite complète 324/324. Reste — Recette Preview du navigateur avec fichiers synthétiques et validation humaine, politique de stockage externe et fichiers non synthétiques non autorisés.
- [~] HIST04 — Inventaire exécutable et déterministe de 115 formulaires / 1 645 champs, 11 pistes syntaxiques (au plus 5 cibles par formulaire, aucune fusion autorisée), neuf sources incomplètes identifiées par ordinals et signalées dans le formulaire. Suite complète 325/325. Reste — Les 115 arbitrages métier et les sources DVF-035, 107, 109–115 restent à fournir ou valider dans un espace privé ; aucune migration historique exécutée.
- [~] DATA01 — 20 migrations manquantes appliquées à Neon FREE preuve-migrations, catalogue 37 migrations / 55 tables FORCE RLS, 433 colonnes, 404 contraintes, 72 politiques, 25 déclencheurs concordants. Posting distant, contrepassation et clôture synthétiques persistés sous SET LOCAL ROLE. Export 11 tables du témoin et restauration exacte hors Neon en PostgreSQL natif, test de restauration locale 3 écritures. Suite complète 326/326. Reste — Connexion distante indépendante diavicin_app refusée INVALID_ARGUMENT par le connecteur, configuration Preview sécurisée, sauvegarde complète hors site durable et RPO/RTO validés. Recette principale intacte.
- [~] REC04 — Chromium 158 sur PostgreSQL natif avec gestionnaires API réels et authentification/transport simulés : navigation 173 écrans, tiers, posting/contrepassation/clôture, révocation admin, notification lue, portail/demande/retrait, habilitation RH, PDF privé/OCR/revue/classement, cycle SaaS et quota. Trois contrôles axe-core sans violation à 1366/390 px, zéro erreur navigateur. 21 fichiers ciblés, 119 cycles génériques/476 audits, 5 réservations, 54 refus du CRUD spécialisé, build et OCR réussis, suite complète 327/327. Reste — Preview Vercel non actualisée : target preview rejeté 400, déploiement de main sans cible bloqué par risque Production. Dernier déploiement READY inchangé. Téléphone physique MFA, revue accessibilité et acceptation métier humaine non prouvés. 13 P0 ouvertes.

Critère par formulaire : référentiel/modele métier, persistance transactionnelle, parcours UI/API, droits RLS/RBAC/ABAC, validation et audit, tests positifs/négatifs A/B, recette Preview. Une consultation/simulation ne compte pas comme achèvement. À date : 119 génériques en code, 54 spécialisés partiels, 115 historiques à qualifier, zéro spécialisé non raccordé. Les 22 anciens partiels n'ont pas été définitivement achevés.

## B. Travaux distants soumis à autorisation ou saisie personnelle

- [x] Réconcilier le catalogue de la branche isolée `preuve-migrations` : 37 migrations, 55 tables FORCE RLS et concordance des colonnes, contraintes, politiques, déclencheurs. Preuves et limites dans [DATA01](DATA01-PREUVES.md). Branche `recette` intacte.
- [ ] Configurer dans Vercel Preview le rôle diavicin_app et les variables de session/identités synthétiques par interface sécurisée, jamais dans le chat/git ; aucune promotion Production. Déclencher Preview actualisée avec preuve SHA.
- [ ] Enrôler MFA téléphone et tester récupération sans communiquer les facteurs ; valider référentiels CGNC/paie et provenances historiques.
- [ ] Décider et vérifier le stockage privé non synthétique autorisé (GED03 permet déjà le témoin PDF privé dans PostgreSQL). Si Cloudinary FREE retenu, preset signé, livraison authentifiée, variables sécurisées, tests synthétiques ; aucun fichier réel.
- [ ] Décision de visibilité GitHub privé et conditions FREE compatibles avec usage. Postman arrêté.

## C. Clôture P0, une par une sur preuve

1. Identité RBAC/ABAC : accès et refus rôles/tenant.
2. Base : CRUD Preview durable et redémarrage.
3. RLS : FORCE, A/B, contexte absent, compte non privilégié.
4. Sessions : connexion réelle, révocation individuelle et globale, limiteur.
5. MFA : enrôlement, anti-rejeu, récupération, révocation.
6. Anti-double vente : deux transactions concurrentes, un seul commit.
7. Audit : immutabilité, rollback, ancrage indépendant.
8. CGNC : validation humaine, références et écriture équilibrée, contrepassation.
9. GED : accès privé, OCR et validation humaine, quarantaine.
10. Sauvegarde : restauration distante isolée, RPO/RTO mesurés.
11. GitHub privé : décision et vérification absence de secret.
12. Recette : parcours sur Preview, mobile et accessibilité, validation humaine.
13. FREE : quotas et conditions vérifiés, procédures exploitation ; aucun paiement.

Chaque porte nécessite preuve runtime identifiée et reproductible. Aucune fermeture sur une simple suite locale. ERP-10 après pilote seulement.

## Reprise technique du 2 janvier 2027

Les preuves ci-dessous portent sur des données synthétiques locales. Les états précédents sont historiques. Aucune porte P0 fermée.

### Socle

PGlite 0.6.4 installé avec npm ci. Le manifeste inclut AUTH04 et FIN01. La délivrance des codes et la vérification de session partagent une transaction. La route impose le produit et les codes disparaissent au changement de session.

Tests réussis — int-rec03-cumulative, int-auth04-recovery, routeguard239, abac235, int-auth03-sessions, syntaxe app.js.

La preuve d’enrôlement MFA téléphone en Preview reste ouverte.

### REF01

Six référentiels fictifs accessibles dans Décisions de recette, versions et revue distincte sous RLS. Contrôles des doublons, validités, dépendances et fusion par lien sans réaffectation.

Tests réussis — ref01, int03a, int03b, int-special01, int-rec03, routeguard239 et syntaxe navigateur.

Reste à rapprocher le registre des tables commerciales historiques et à valider les écrans sur Preview.

### ADM01

Six écrans de décision administrative soumis au MFA, y compris la lecture et le rejet. Deux administrateurs distincts peuvent révoquer un membre non administrateur. La politique SQL empêche toute nouvelle session et toute réutilisation à la requête suivante.

Tests réussis — adm01, ref01, int07a, int07b, int-auth03 et syntaxe navigateur.

Restent le parcours sur Preview et le traitement des administrateurs. Les avis de rôle, audit et sauvegarde ne créent aucun droit ni restauration.

### WF01

Le circuit restreint les approbations et rejets des fiches génériques. Une délégation datée peut désigner un autre contrôleur. La file SQL conserve les rappels et notifications sans doublon ni envoi.

Tests réussis — wf01, int09c, int09a, workflow, int01-transition et syntaxe navigateur.

Restent la recette Preview des six écrans et le suivi de lecture de la file. Les écrans de préparation historiques restent distincts.

### PORT02

Quatre types de dossiers nécessitent un lien vers la bonne fiche validée et sa version. Le retrait coupe la lecture, les demandes et les consentements pour ce sujet.

Tests réussis — port02, int-portal01, flowportals, portalaccess, portalrequests126 et syntaxe navigateur.

Il faut alimenter les liens après contrôle de la correspondance métier. Les dossiers sans lien sont volontairement masqués. Recette Preview à faire.

### SAAS02

Simulation des cycles tenant, abonnement et support. Un autre opérateur statue. Quota de places contrôlé sur le maximum déclaré. Les six vues restent à prix nul.

Tests réussis — saas02, int-saas01, saasops, saasbilling127 et syntaxe navigateur.

Recette Preview à faire. Un ancien brouillon sans auteur reste en lecture. Aucun provisionnement ni paiement.

### HR03

Les douze actes synthétiques sont versionnés sous habilitations distinctes de lecture, préparation et approbation. Contrôle de durée des absences et rapprochement brut moins retenues.

Tests réussis — hr03, int-hr02, erp07, int06a, int06b, payroll et syntaxe navigateur.

Restent la validation des règles de paie, la configuration des habilitations de recette et la recette Preview. Aucun calcul réglementaire.

### GED03

PDF fictif déterministe, contrôle des octets, de la taille et de l’empreinte versionnée. Quarantaine et second lecteur avant toute intention de classement ou de signature.

Tests réussis — ged03, int09b, int-ops03, erp08, ocr-intake et syntaxe navigateur.

Seul le PDF synthétique est admis. Prochaines preuves sur Preview avec fichiers synthétiques, stockage privé, scan et extraction OCR. Aucun fichier réel et aucune signature.

### HIST04

Les 1 645 champs des 115 formulaires sont adressables par ordinal sans recopier les clés. Le contrôle à blanc refuse les collisions et les champs requis oubliés. Neuf formulaires portent un indicateur de source incomplète.

Tests réussis — hist04, historical-qualification, historical-migration-plan et registry-288.

Les 115 décisions métier restent ouvertes. Les références de provenance sont contrôlées syntaxiquement. Aucune fusion historique ni migration autorisée.

### DATA01

30 migrations et 53 tables sous FORCE RLS. Concurrence, rollback, écriture comptable et contrepassation sous rôle de test, restauration dans un répertoire séparé [mesurées sur PostgreSQL 17.10](DATA01-PREUVES.md).

Tests réussis — proof:postgres, data01, sql-integration, int-rec03, int02a/b/c, int-auth02/03/04.

Le lecteur applicatif reste sans posting. Restent la migration distante contrôlée, la connexion indépendante sur Preview et la sauvegarde hors site avec objectifs validés.

### REC04

Les 119 formulaires génériques passent un cycle de création, édition, soumission et approbation distincte. Vérifications de l’isolement, des 476 événements et des cinq lots. Refus du chemin générique pour les 54 spécialisés. Navigation sur 173 écrans et validation d’un tiers sous Chromium. [Guide et limites](ARCHITECTURE-REPRISE.md).

Tests réussis — rec04, recette, recettecdc145, registry-288, screenrecette114, uatevidence, p0readiness246, mobilerecettecdc170, routeguard239, deux contrôles de syntaxe, proof:lots et proof:browser avec PostgreSQL.

Restent les parcours complets sur Preview, la recette mobile sur appareil physique, la revue d’accessibilité humaine et la validation métier des KPI.

### Vérifications transversales

Le passage REC04 a corrigé la perte de saisie lors du rendu répété du même formulaire, la purge au changement de session et la couverture MFA des décisions administratives. Le test de délégation vérifie directement la ligne renvoyée, indépendamment du pilote SQL. Les dix lots ont été rejoués dans l’ordre via `npm run proof:lots`. Les neuf scénarios avec données utilisent une connexion indépendante au rôle applicatif PostgreSQL. HIST04 s’exécute sans base.

Aucun déploiement, paiement, accès à une base distante ou traitement de dossier réel pendant cette reprise. Postman reste arrêté. La validation sur Preview nécessite la configuration sécurisée et les décisions indiquées en section B.

La suite finale locale a réussi après installation verrouillée. Elle contient 315 scripts de test distincts et le contrôle de génération du contrat KPI. La construction des ressources OCR, la reconnaissance de trois supports fictifs, la restauration PostgreSQL et les deux variantes de la recette Chromium ont également réussi. Les sessions et le transport de la recette navigateur sont simulés.

### Historique de la reprise sur main

- Socle [`bed46bc7e6`](https://github.com/tomas-werner/DIAVICIN-/commit/bed46bc7e69f1fd61d005f2ccc8012ff0e94131f449139ef75a69d96a66ab0f6)
- REF01 [`38cb3505ce`](https://github.com/tomas-werner/DIAVICIN-/commit/38cb3505ced1730639777334540b6d864474d883d58c700de79da92ecd238f61)
- ADM01 [`6c1254a72f`](https://github.com/tomas-werner/DIAVICIN-/commit/6c1254a72fb9790419bc0865e6478b9a8e8db8f60d64c14d916d10ecfd1b6e2d)
- WF01 [`4af6b19b7f`](https://github.com/tomas-werner/DIAVICIN-/commit/4af6b19b7fa38affe4264f103cacab79b6d8cdff0ee946d5eaf7cc1c1a5880bc)
- PORT02 [`f47ca98e1c`](https://github.com/tomas-werner/DIAVICIN-/commit/f47ca98e1c9c890f06afdd7c4093438930d2892f900bdcd09dc74025fe8fd617)
- SAAS02 [`b4c224a785`](https://github.com/tomas-werner/DIAVICIN-/commit/b4c224a785d4fb692304dec217c701d6971b3b3355cd9d968db56c457961a9b1)
- HR03 [`c92ec07c08`](https://github.com/tomas-werner/DIAVICIN-/commit/c92ec07c08926fa21806bdbb7d9e859ac2faefcee3c1f430c329ba1ea4dc2be3)
- GED03 [`63ccfee358`](https://github.com/tomas-werner/DIAVICIN-/commit/63ccfee3582e254f60779fd600f2427a9050ebc55bfd715e33a05aae7a73925c)
- HIST04 [`07a4247be4`](https://github.com/tomas-werner/DIAVICIN-/commit/07a4247be4b65664686e35329cdb3c8d68bdbece8862b0ec7ded3a3be14e7c4e)
- DATA01 [`d28bc396f4`](https://github.com/tomas-werner/DIAVICIN-/commit/d28bc396f41292aae41caee2c84c2ab2b175900de2804aed6057cb1041b990e5)
- REC04 est la révision qui introduit [le guide de reproduction](ARCHITECTURE-REPRISE.md) et [la recette des 119 formulaires](../tests/rec04.test.js).

### FIN01 — reprise intégrée du 2 janvier 2027

Posting fictif via validation distincte, déclencheur propriétaire NOLOGIN sans BYPASSRLS, contrepassation et clôture, six consultations contrôlées. Test natif PostgreSQL et suite npm test 317/317 réussis.

Reste — Plan CGNC, allocations de lettrage, certification des états et Preview distante à valider. Aucun compte réglementaire ni donnée réelle.

### REF01 — reprise intégrée du 2 janvier 2027

Rapprochement persistant versionné des tiers, articles et tarifs historiques, qualité, unité, dates et dépendances contrôlées, sans modifier les anciens tarifs. PostgreSQL natif et 318/318 commandes de la suite complète réussis.

Reste — Correspondances historiques réelles et Preview métier à accepter, aucune donnée réelle importée.

### ADM01 — reprise intégrée du 2 janvier 2027

Révocation des administrateurs par deux autres administrateurs avec MFA, garde SQL conservant deux administrateurs, contrôle des sessions et isolation. PostgreSQL natif et 319/319 commandes réussis. Compte Vercel Hobby confirmé, dernière Preview observée sur ancien SHA.

Reste — Provisionnement et changement de rôles synchronisés avec la configuration d’authentification sécurisée, recette distante après réconciliation des migrations.

### WF01 — reprise intégrée du 2 janvier 2027

File interne et accusé de lecture personnel persistant et idempotent, accessible depuis Relances et Notifications, contrôlé en PostgreSQL natif. 320/320 commandes de la suite complète réussies.

Reste — Recette distante des circuits, aucun envoi externe activé.

### PORT02 — reprise intégrée du 2 janvier 2027

Rattachement des quatre types de dossiers à une fiche validée, version et référence exacte, sujet autorisé et deux administrateurs distincts. Création atomique, consultation, demande, retrait et refus intersociété vérifiés sur PostgreSQL natif. Suite complète 321/321.

Reste — Correspondances réelles à approuver, comptes portail sécurisés et recette distante. Aucun dossier réel.

### SAAS02 — reprise intégrée du 2 janvier 2027

Affichage consommation déclarée, limite, places restantes, dépassement. Garde transactionnelle SQL contre activation hors quota ou abonnement concurrent, contrôle du prix nul. PostgreSQL natif et 322/322 commandes réussis.

Reste — Usage et quotas réels de la plateforme à mesurer sur Preview configurée. Données simulées, aucun provisionnement ni paiement.

### HR03 — reprise intégrée du 2 janvier 2027

Habilitations RH synthétiques versionnées sous double contrôle MFA, révocation persistante, refus inter-tenant et protection des identifiants. PostgreSQL natif, suite complète 323/323.

Reste — Validation des règles de paie et CGNC, configuration des identités et habilitations réelles, recette Preview. Aucun calcul réglementaire.

### GED03 — reprise intégrée du 2 janvier 2027

Dépôt PDF synthétique versionné dans PostgreSQL privé FORCE RLS sous double contrôle administrateur, octets et SHA-256 vérifiés, lecture limitée aux sujets autorisés, extraction PDF.js et OCR local relié au formulaire, classement après revue. PostgreSQL natif, moteur OCR et build réussis, suite complète 324/324.

Reste — Recette Preview du navigateur avec fichiers synthétiques et validation humaine, politique de stockage externe et fichiers non synthétiques non autorisés.

### HIST04 — reprise intégrée du 2 janvier 2027

Inventaire exécutable et déterministe de 115 formulaires / 1 645 champs, 11 pistes syntaxiques (au plus 5 cibles par formulaire, aucune fusion autorisée), neuf sources incomplètes identifiées par ordinals et signalées dans le formulaire. Suite complète 325/325.

Reste — Les 115 arbitrages métier et les sources DVF-035, 107, 109–115 restent à fournir ou valider dans un espace privé ; aucune migration historique exécutée.

### DATA01 — reprise intégrée du 2 janvier 2027

20 migrations manquantes appliquées à Neon FREE preuve-migrations, catalogue 37 migrations / 55 tables FORCE RLS, 433 colonnes, 404 contraintes, 72 politiques, 25 déclencheurs concordants. Posting distant, contrepassation et clôture synthétiques persistés sous SET LOCAL ROLE. Export 11 tables du témoin et restauration exacte hors Neon en PostgreSQL natif, test de restauration locale 3 écritures. Suite complète 326/326.

Reste — Connexion distante indépendante diavicin_app refusée INVALID_ARGUMENT par le connecteur, configuration Preview sécurisée, sauvegarde complète hors site durable et RPO/RTO validés. Recette principale intacte.

### REC04 — reprise intégrée du 2 janvier 2027

Chromium 158 sur PostgreSQL natif avec gestionnaires API réels et authentification/transport simulés : navigation 173 écrans, tiers, posting/contrepassation/clôture, révocation admin, notification lue, portail/demande/retrait, habilitation RH, PDF privé/OCR/revue/classement, cycle SaaS et quota. Trois contrôles axe-core sans violation à 1366/390 px, zéro erreur navigateur. 21 fichiers ciblés, 119 cycles génériques/476 audits, 5 réservations, 54 refus du CRUD spécialisé, build et OCR réussis, suite complète 327/327.

Reste — Preview Vercel non actualisée : target preview rejeté 400, déploiement de main sans cible bloqué par risque Production. Dernier déploiement READY inchangé. Téléphone physique MFA, revue accessibilité et acceptation métier humaine non prouvés. 13 P0 ouvertes.

## Reprise P0 — 2 janvier 2027

- [~] P0-01 à P0-06 : `npm run proof:p0-http` exécute les gestionnaires HTTP par défaut via HTTPS local et connexion PostgreSQL 17 native indépendante avec TLS vérifié. Authentification réelle de comptes exclusivement synthétiques, cookie signé Secure/HttpOnly/SameSite, TOTP et anti-rejeu, récupération concurrente, révocation individuelle/globale, limiteur d'identité connue, CRUD durable, refus A/B et double réservation (1 succès, 1 conflit). 7 sessions, 3 événements de sécurité, 3 événements d'audit et 1 attribution persistants. En Preview, l'API fiches refuse désormais l'en-tête d'identité attendue absent. Correction du test ADM01 (horodatage unique). Tests ciblés verts, suite 327/327 après correction. Aucun facteur réel ou secret conservé. Preuve locale, aucune porte fermée ; rester exigeant pour la Preview distante et le téléphone physique.

- [~] P0-07 : témoin SHA-256 de deux événements synthétiques persistés dans Neon FREE, contrôle des privilèges, isolation A/B et vérification du préfixe GitHub ; reste ancrage périodique sous autorité indépendante.
- [~] P0-08/P0-09 : posting/contrepassation/clôture et PDF privé/OCR/revue réellement retestés, validations métier et Preview toujours ouvertes.
- [~] P0-10 : copie isolée Neon de 55 tables/106 lignes, empreintes identiques ; restauration physique locale chiffrée authentifiée de 55 tables/33 lignes, RPO 1 536 ms/RTO 995 ms mesurés localement. Pas de sauvegarde distante hors site complète : export intégral refusé pour tables sensibles.
- [~] P0-11 : scan statique ciblé 796 fichiers sans motif de secret ; historique exhaustif et décision de visibilité/protections non prouvés.
- [~] P0-12 : Chromium 158, 173 écrans, trois contrôles axe-core sans violation, zéro erreur, vrais handlers et PostgreSQL natif (transport/session simulés). Preview actuelle et téléphone physique non prouvés.
- [~] P0-13 : Neon FREE/Vercel Hobby observés, 4/10 branches, garde FREE à échec fermé ; sept métriques inconnues et usage non commercial non confirmé.

Vérification finale : 330/330 commandes réussies, 21 fichiers ciblés, build et OCR verts. **0/13 P0 fermées** ; le détail des preuves, limites, sources de recherche et blocages personnels/techniques est dans [P0-CLOTURE-PREUVES](P0-CLOTURE-PREUVES.md). Production NO-GO.

### P0-09 — garde des octets, reprise du 2 janvier 2027
La revue GED refuse désormais une fiche sans fichier privé réellement persisté : plus de reconstruction d'octets de substitution. Le nouveau déclencheur PostgreSQL vérifie l'empreinte et l'égalité du document avec le PDF synthétique canonique, y compris pour une insertion SQL directe ; un ancien état approuvé sans octets ne permet plus de classer. Lecture contrôlée par la même validation canonique. Tests négatifs directs et parcours privé/OCR sur PostgreSQL natif réussis. Migration 38 locale ; reste la réconciliation distante (connexion Neon refusée INVALID_ARGUMENT), le moteur antivirus pour des fichiers non synthétiques et la recette Preview. Aucun fichier externe activé ; P0-09 ouverte.

### P0-09 / DATA01 — réconciliation distante
La base exacte est `diavicin` (et non neondb). Migration 38 appliquée ensuite dans la branche isolée Neon FREE `preuve-migrations`. Déclencheur et politique constatés, 55 tables FORCE RLS. Deux administrateurs synthétiques ont proposé/approuvé le dépôt, un PDF persisté dont SHA-256 concorde, puis proposé/approuvé la quarantaine ; le tenant B voit zéro octet et zéro revue. Test de référence falsifiée distant rejeté (INVALID_ARGUMENT générique du connecteur ; erreur précise vérifiée en PostgreSQL local). Compte indépendant `diavicin_app` toujours refusé INVALID_ARGUMENT malgré base correcte ; preuve distante sous SET LOCAL ROLE uniquement. Branche recette intacte, P0 ouvertes.

### P0-11 / P0-13 — contrôle de publication et quotas
Scan redigé de 801 fichiers du snapshot et nouveaux scripts : aucun motif, aucun fichier absent, pas de valeurs affichées. Détecteur d'historique testé sur un dépôt Git synthétique avec jeton factice supprimé dans un commit ultérieur ; historique distant réel non monté, API d'alertes GitHub interdite par connecteur. Le scan ne remplace pas Gitleaks ni une revue de l'entropie/secrets inconnus.
Neon FREE confirmé : 1 310 secondes de calcul pondéré sur plafond 360 000, 78 498 octets de transfert sur plafond conservateur 5 milliards, 4/10 branches. API de consommation détaillée 403 plan Launch+, pas de changement de plan. Garde améliorée : unité, source, période, scope compte/projet et plafond officiel, stockage total organisation et quotas CDN/origine ajoutés. 3/11 mesures disponibles ; 8 inconnues, usage non commercial non confirmé, refus de GO. Vercel Hobby confirmé mais le contexte Git ne lie pas DIAVICIN- (DIAVIFIN est un dépôt différent) : pas de déploiement depuis cette liaison. Tests ciblés et suite 331/331.

Confirmation Vercel : projet diavicin existant avec link:null ; deployment READY sur ancien SHA. Observabilité agrégée 402 (Pro/Enterprise), aucun abonnement. Nouveau test backup natif après migration 38 : 55 tables/33 lignes restaurées, RPO local 3027 ms, RTO local 1498 ms. Nouvel HTTPS/TLS natif réussi. Sauvegarde externe et Preview restent non prouvées.

### P0-07 — témoin signé et cadence
Signature Ed25519 vérifiée avec clé publique épinglée, précédent checkpoint, continuité, horodatage et délai maximal 24 h ; rejet des rejeux, troncatures, clés erronées et retards. Tête réelle Neon synthétique (2 lignes) relue et signée à titre de preuve ponctuelle ; seule clé publique publiée, clé privée non persistée. Reste l'autorité externe durable et exécution périodique réelle ; aucune fermeture P0. Nouveau passage natif des onze lots : 21 fichiers ciblés réussis.

Suite complète finale 332/332. Snapshot de publication 804 fichiers, zéro motif détecté, zéro absent. 38 migrations sur la branche Neon synthétique, 55 FORCE RLS ; production NO-GO. Les points nécessitant un opérateur indépendant, la Preview sécurisée et les arbitrages métier restent ouverts, sans données réelles.
