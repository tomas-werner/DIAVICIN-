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
