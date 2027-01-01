# FIN01 — état de preuve

État au 01/01/2027 : **partiel, non clôturé**. Aucun posting comptable durable, aucune clôture réelle, aucune certification CGNC et aucun écran n'est déclaré prêt pour production.

## Contrôles exécutés

Tests ciblés locaux passés :

- `node tests/erp02a-journal.test.js` : contrat de proposition équilibrée, séparation préparateur/relecteur, politique de double approbation et contrepassation simulée. Le test vérifie explicitement `postingPerformed: false` et `writePerformed: false`.
- `node tests/erp02b-finance.test.js` : banque/fiscalité/trésorerie sans automatisation.
- `node tests/int02a-finance-read.test.js` : quatre vues en lecture seule, droits et tenant.
- `node tests/int02b-balance.test.js` : agrégats/centimes en lecture, aucun posting.
- `node tests/int02c-lettering.test.js` : lecture du lettrage, aucune opération automatique.

## Restant pour clôturer FIN01

La migration additive [fin01-posting-runtime-preview.sql](../db/fin01-posting-runtime-preview.sql) a été appliquée sur `preuve-migrations` (branche Neon FREE isolée), après vérification des six tables en RLS/FORCE RLS. Le rôle `diavicin_app` y a SELECT/INSERT uniquement sur les tables du ledger; UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER restent refusés. La requête de vérification de privilèges a retourné `INSERT=true`, `UPDATE=false`, `DELETE=false`.

Le connecteur Neon a rejeté l'appel d'INSERT runtime avec `INVALID_ARGUMENT`; aucun posting réel n'est revendiqué sur cette base. Une écriture n'a donc pas été prouvée durable sous le rôle applicatif. Les six parcours intégrés, API de posting, A/B, validation humaine distincte, clôture irréversible avec contrepassation, états rapprochés et recette Preview restent à faire. Ne pas fermer FIN01 ni aucun P0 sur les tests locaux et contrôles de droits seuls. Toute validation CGNC reste une décision métier.

Aucun secret, aucune donnée réelle et aucun changement Production n'ont été utilisés.
