# DIAVICIN — To-do restante, ordre de finalisation
Reprise du 01/01/2027, parent vérifié `e338c55d688b`. Préproduction fictive, FREE, aucun secret ou donnée réelle. Production NO-GO ; 0/13 portes P0 fermées. Cette liste complète le registre maître sans effacer les historiques.

## A. Travaux autonomes (code, tests, preuves locales)
- [x] INT-AUTH03 : gestion personnelle des sessions actives et révocation des autres sessions, sous identité et RLS ; aucun droit supplémentaire sur les autres sujets.
- [x] AUTH04 : récupération MFA avec codes à usage unique de 128 bits hachés, consommation atomique et anti-rejeu, révocation des sessions, limitation PostgreSQL des tentatives par empreinte HMAC, audit sans facteur secret. API Preview + écran de secours ajoutés. Tests ciblés verts et preuve PostgreSQL FREE réelle sur `preuve-migrations` (RLS, isolation, consommation concurrente, limiteur). Détail : [INT-AUTH04](INT-AUTH04-PREUVES.md). La recette login téléphone/Preview reste ouverte; les 13 P0 ne sont pas fermées.
- [~] FIN01 (partiel, non clôturé) : tests ERP-02A/02B, INT-02A/B/C et vérification migration passés. Sur Neon FREE `preuve-migrations`, RLS/FORCE RLS et droits INSERT/SELECT sans UPDATE/DELETE vérifiés; l’INSERT applicatif de preuve a été refusé par le connecteur, aucun posting durable revendiqué. Restent API et six parcours intégrés, posting sous rôle applicatif, A/B, clôture/contrepassation, états rapprochés et recette Preview. [Preuves](FIN01-PREUVES.md).
- [ ] REF01 — Six référentiels fictifs accessibles dans Décisions de recette, versions et revue distincte sous RLS. Contrôles des doublons, validités, dépendances et fusion par lien sans réaffectation. Reste à rapprocher le registre des tables commerciales historiques et à valider les écrans sur Preview.
- [ ] ADM01 — Six écrans de décision. Deux administrateurs distincts peuvent révoquer un membre non administrateur. La politique SQL empêche toute nouvelle session et toute réutilisation à la requête suivante. Restent le parcours sur Preview et le traitement des administrateurs. Les avis de rôle, audit et sauvegarde ne créent aucun droit ni restauration.
- [ ] WF01 — Le circuit restreint les approbations et rejets des fiches génériques. Une délégation datée peut désigner un autre contrôleur. La file SQL conserve les rappels et notifications sans doublon ni envoi. Restent la recette Preview des six écrans et le suivi de lecture de la file. Les écrans de préparation historiques restent distincts.
- [ ] PORT02 — Quatre types de dossiers nécessitent un lien vers la bonne fiche validée et sa version. Le retrait coupe la lecture, les demandes et les consentements pour ce sujet. Il faut alimenter les liens après contrôle de la correspondance métier. Les dossiers sans lien sont volontairement masqués. Recette Preview à faire.
- [ ] SAAS02 — Simulation des cycles tenant, abonnement et support. Un autre opérateur statue. Quota de places contrôlé sur le maximum déclaré. Les six vues restent à prix nul. Recette Preview à faire. Un ancien brouillon sans auteur reste en lecture. Aucun provisionnement ni paiement.
- [ ] HR03 — Les douze actes synthétiques sont versionnés sous habilitations distinctes de lecture, préparation et approbation. Contrôle de durée des absences et rapprochement brut moins retenues. Restent la validation des règles de paie, la configuration des habilitations de recette et la recette Preview. Aucun calcul réglementaire.
- [ ] GED03 — PDF fictif déterministe, contrôle des octets, de la taille et de l’empreinte versionnée. Quarantaine et second lecteur avant toute intention de classement ou de signature. Seul le PDF synthétique est admis. Prochaines preuves sur Preview avec fichiers synthétiques, stockage privé, scan et extraction OCR. Aucun fichier réel et aucune signature.
- [ ] HIST04 — Les 1 645 champs des 115 formulaires sont adressables par ordinal sans recopier les clés. Le contrôle à blanc refuse les collisions et les champs requis oubliés. Neuf formulaires portent un indicateur de source incomplète. Les 115 décisions métier restent ouvertes. Les références de provenance sont contrôlées syntaxiquement. Aucune fusion historique ni migration autorisée.
- [ ] DATA01 — 30 migrations et 53 tables sous FORCE RLS. Concurrence, rollback, écriture comptable et contrepassation sous rôle de test, restauration dans un répertoire séparé [mesurées sur PostgreSQL 17.10](DATA01-PREUVES.md). Le lecteur applicatif reste sans posting. Restent la migration distante contrôlée, la connexion indépendante et la sauvegarde hors site avec objectifs validés.
- [~] REC04 : matrice/registre/contrôles locaux testés; recette humaine Preview et couverture spécialisée/accessibilité complète restent ouvertes. Tests : recette, recettecdc145, registry-288, screenrecette114, uatevidence, p0readiness246. [État détaillé](REF01-REC04-ETAT-TESTS.md).

Critère par formulaire : référentiel/modele métier, persistance transactionnelle, parcours UI/API, droits RLS/RBAC/ABAC, validation et audit, tests positifs/négatifs A/B, recette Preview. Une consultation/simulation ne compte pas comme achèvement. À date : 119 génériques en code, 54 spécialisés partiels, 115 historiques à qualifier, zéro spécialisé non raccordé. Les 22 anciens partiels n'ont pas été définitivement achevés.

## B. Travaux distants soumis à autorisation ou saisie personnelle
- [ ] Migrations Neon manquantes hors périmètre AUTH04 : l'autorisation actuelle a servi uniquement à appliquer AUTH02 (pré-requis) et AUTH04 sur la branche isolée `preuve-migrations`; ne pas toucher à `recette`. Réconcilier les autres migrations manquantes une par une, avec autorisation et preuve ciblées.
- [ ] Configurer dans Vercel Preview le rôle diavicin_app et les variables de session/identités synthétiques par interface sécurisée, jamais dans le chat/git ; aucune promotion Production. Déclencher Preview actualisée avec preuve SHA.
- [ ] Enrôler MFA téléphone et tester récupération sans communiquer les facteurs ; valider référentiels CGNC/paie et provenances historiques.
- [ ] Cloudinary FREE : preset signé, livraison authentifiée, variables sécurisées, tests fichiers synthétiques ; aucun fichier réel.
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

Six écrans de décision. Deux administrateurs distincts peuvent révoquer un membre non administrateur. La politique SQL empêche toute nouvelle session et toute réutilisation à la requête suivante.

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

Le lecteur applicatif reste sans posting. Restent la migration distante contrôlée, la connexion indépendante et la sauvegarde hors site avec objectifs validés.
