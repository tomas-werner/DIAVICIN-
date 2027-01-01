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

Le critère du lot demande six parcours intégrés, persistance transactionnelle sous PostgreSQL avec RLS et tests A/B, validation humaine distincte, clôture irréversible avec contrepassation, états rapprochés et recette Preview. Les fichiers présents ne prouvent pas l'ensemble : le contrat ERP-02A ne poste pas et les vues INT-02A/B/C sont en lecture seule. Ne pas fermer FIN01 ni aucun P0 sur ces seuls tests locaux. Toute validation CGNC reste une décision métier.

Aucun secret, aucune donnée réelle et aucun changement Production n'ont été utilisés.
