# REF01 à REC04 — points de contrôle

> Instantané historique des premiers contrôles documentaires. La [reprise technique du 2 janvier](TODO-RESTANT-FINALISATION.md) et le [guide de reproduction](ARCHITECTURE-REPRISE.md) décrivent les implémentations et preuves suivantes.

Ces commits consignent uniquement l'état vérifié de chaque lot. Ils ne valent pas clôture fonctionnelle; les lots restent partiels jusqu'aux preuves runtime et parcours listés dans la to-do.

## REF01

- Tests ciblés passés : int03a-master-read, int03b-reference-aggregates, refadmin, currencycdc199, dedupe.
- État : tests de lecture/agrégats/dédoublonnage verts; mutations versionnées, six parcours et fusion auditée PostgreSQL restent ouverts.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## ADM01

- Tests ciblés passés : int07a-admin-workflow, int07b-audit, accessreview, companyparams160, audittrailcdc163.
- État : agrégats, audit et revue d'accès testés; révocation effective, approbation distincte et six parcours persistants restent ouverts.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## WF01

- Tests ciblés passés : int09a-exceptions-scan, workflowsla, workflow.
- État : exceptions/SLA/CRUD générique testés; circuits, délégations durables et idempotence restent ouverts. int09c-workflow-drafts bloque sans PGlite.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## PORT02

- Tests ciblés passés : flowportals, portalaccess, portalrequests126.
- État : contrats/demandes/consentements testés; preuve intégrée PostgreSQL et raccordement canonique restent ouverts. int-portal01 bloque sans PGlite.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## SAAS02

- Tests ciblés passés : saasops, saasbilling127.
- État : supervision et simulation sans paiement testées; cycle intégré et séparation opérateur restent ouverts. int-saas01 bloque sans PGlite.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## HR03

- Tests ciblés passés : erp07-hr, hr, hrdossier, payroll, leaves, int06a-hr-access, int06b-hr-scoped.
- État : parcours synthétiques et habilitations testés; persistance RH/paie et validation métier restent ouvertes. int-hr02-dossiers bloque sans PGlite.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## GED03

- Tests ciblés passés : int08a-ged-read, gedassets, cloudinaryged238, ocr-intake.
- État : lecture GED/OCR et garde-fous testés; versions, quarantaine persistée et validation humaine restent ouvertes. int09b-ged-versions bloque sans PGlite.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## HIST04

- Tests ciblés passés : historical-qualification, historical-migration-plan, registry-288.
- État : inventaire ordinal/dry-run testés (115 formulaires, 1 645 champs); provenance et décisions métier manquantes, aucune migration effective.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## DATA01

- Tests ciblés passés : rlsproofcdc172, backupdrillcdc168, backup, neonpack236.
- État : contrôles statiques et sauvegarde locale testés; convergence, rollback/concurrence et restauration indépendante RPO/RTO restent à prouver.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## REC04

- Tests ciblés passés : recette, recettecdc145, registry-288, screenrecette114, uatevidence, p0readiness246.
- État : matrice/registre/contrôles locaux testés; recette humaine Preview et couverture spécialisée/accessibilité complète restent ouvertes.
- Commit checkpoint : documentation/to-do seulement; le lot reste partiel.

## Reprise intégrée — preuves du 2 janvier 2027

Ce tableau supplante les anciens checkpoints pour le suivi des travaux autonomes. Les tests ciblés `tests/<lot>-completion.test.js --postgres` sont exécutés sur PostgreSQL natif sauf HIST04 et REC04-completion (tests de structure et de garde HTTP). Les commandes intégrales du script npm test ont été exécutées à chaque étape. Les parcours en code sont partiels au regard de la recette humaine et distante.

| Lot | Commit vérifié sur main | Commandes complètes réussies |
|---|---|---:|
| FIN01 | 00ae018e16eb328a9d54698dd4cef78e8cfdbed2395d6dd735f8175111d25b3d | 317/317 |
| REF01 | 27021cc6a2c7f04026e276193bdfda123634955dc6132cfcbd5d133ac52f18b2 | 318/318 |
| ADM01 | a582f62075d28eb431141601018ad8b8e460c95f256165e087acc130c2c12371 | 319/319 |
| WF01 | b9b647b5409f2d2bda521f62f0c1e8a83eda5b9db28d7b384586bb1e2cfb1e5f | 320/320 |
| PORT02 | eba80cf11c994809dbb89ae0dcc8da9a9d03dab0d3c57b4028b5ea111d695ec6 | 321/321 |
| SAAS02 | f7d39417281da7c1cbc0ed6a09ab78f32a5e3f10c84decd8d5827a4ab288d15a | 322/322 |
| HR03 | 88a382bc325df0577044f226bb41200d83379e2ade9e41362a53ba3d19b1a87b | 323/323 |
| GED03 | 3547e864a1b6ca43ad14709d583e2fc32b14aeacfcc1186eac3e8386aebc15ca | 324/324 |
| HIST04 | 2428b9a99876a66077a1c3a1efd78e025847f015a21cbaa75be2d29a693d051b | 325/325 |
| DATA01 | 5255292fe1155391282325f1a95de6c0f8e6349bfb192685f059823f23564dfe | 326/326 |
| REC04 | Commit portant cette mise à jour (identifiant à relire depuis main) | 327/327 |

### Bilan REC04

- `npm run proof:lots` vert sur les 21 fichiers ciblés. `npm run test:all` retourne {"total":327,"passed":327,"failed":[]}. Le runner exécute les commandes du script npm test sans filtrer.
- `npm run proof:browser -- --postgres` vert : Chromium 158.0.8127.0, 173 écrans natifs, 52 combinaisons distinctes chemin/opération/action observées (lectures et mutations). Parcours réellement exécutés via les gestionnaires de décisions, finance-read, portail, SaaS et ops03. Connexion PostgreSQL locale indépendante pour chaque requête. Authentification et transport interceptés par le banc, pas une Preview distante. Tiers, décision de posting, lecture réelle de 1 230 centimes, contrepassation, clôture, révocation administrateur, notification acquittée, rattachement portail et demande/retrait, habilitation RH, dépôt PDF privé et extraction OCR par moteur local, revue et intention de classement, tenant/plan/abonnement SaaS, quota déclaré. Aucun paiement, provisionnement, envoi externe ni signature. Les quatre types de portail et les autres habilitations RH sont couverts par les tests ciblés, pas tous en Chromium.
- Trois états automatisés axe-core, 1366 et 390 px, zéro violation et zéro débordement ; zéro erreur navigateur. Une recette physique et une revue humaine restent requises.
- Corrections réalisées après échec : protection DTO RH, appartenance SET temporaire aux rôles exécutants pour le propriétaire de migration Neon, contexte de transaction du test comptable, attente de plusieurs lignes SaaS dans Chromium et conversion décimale exacte des centimes. Toutes les suites ont été rejouées après correction.
- Vercel Hobby : demande de Preview explicite 400 (cible preview non acceptée par l'API). La tentative sans cible a été refusée par contrôle de sécurité car main est la branche de production. Aucun contournement. Vérification ultérieure : dernière Preview READY `dpl_BRDVFG75FpKyjT3RukF4MY6xYGWu` inchangée, live=false, protection SSO active. Impossible d'attester les parcours sur le dernier SHA à distance ; configuration Preview sécurisée et chemin de déploiement non-production à établir.
- Neon FREE : le catalogue distant et le témoin comptable réconciliés ; contrôle sous SET LOCAL ROLE de diavicin_app sans superuser/BYPASSRLS/CREATEROLE/CREATEDB/replication/appartenance privilégiée, 55 tables actives, 2 écritures et période clôturée. Le login indépendant distant reste refusé par le connecteur. Restauration de 11 tables du seul témoin hors Neon, pas de sauvegarde complète durable.

### Décisions et actions humaines restantes

1. CGNC : plan de comptes, journaux, schémas de posting, règles/taux fiscaux datés, lettrage et états certifiés ; validation compétente avant données réelles.
2. REF01 / PORT02 : correspondances métier de tiers, articles, tarifs et sujets/dossiers, provenance et acceptation des règles de rapprochement.
3. ADM01 / WF01 / HR03 : matrice définitive de séparation des tâches, administrateurs autorisés, circuits et droits RH/paie (portées, révocations, délégations), paramètres paie validés (CNSS/AMO, barèmes et conventions applicables). Identités synthétiques et variables via interfaces sécurisées ; aucun secret dans le chat/git.
4. SAAS02 : limites contractuelles et quota FREE d'exploitation à accepter, mesurer sur Preview, aucun abonnement payant.
5. GED03 : politique de droits de lecture, conservation, contrôle des fichiers et choix de stockage privé hors fixture ; revue humaine OCR.
6. HIST04 : 115 arbitrages, neuf sources à fournir en privé : DVF-035, DVF-107 et DVF-109 à DVF-115. Les 11 pistes syntaxiques ne sont pas des correspondances validées.
7. DATA01 : accès sécurisé indépendant limité à Preview, destination hors site FREE durable, RPO/RTO et stratégie de rétention à approuver. Ne pas toucher à la branche recette principale.
8. REC04 : établir chemin de déploiement exclusif Preview ; enrôlement MFA et récupération sur téléphone physique, tests de parcours et d'accessibilité humaine, validation métier des KPI et acceptation. Décider si le dépôt doit passer privé et vérifier les conditions FREE. Postman arrêté et production NO-GO.

**0/13 portes P0 fermées.** Les tests de fixture et les preuves SQL sous SET ROLE ne prouvent ni la recette finale ni la conformité réglementaire.
