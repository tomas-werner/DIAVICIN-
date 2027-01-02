# DATA01 — PostgreSQL local, 2 janvier 2027

Depuis la racine, exécuter `npm ci --ignore-scripts --no-audit --no-fund`, puis `npm run proof:postgres` avec un compte local non root et PostgreSQL 17, pgcrypto, initdb et pg_ctl. Si pg_config est absent, fournir le chemin du répertoire bin par DIAVICIN_PG_BIN. L'essai crée son propre cluster éphémère sur la boucle locale. Il ignore les URL du projet. Aucun compte distant n’est requis.

## Observations sur PostgreSQL 17.10

- Manifeste de 30 migrations. Les colonnes, types, nullabilités et politiques d’une installation neuve concordent avec la reprise au jalon des 20 migrations REC03 avec une fiche fictive conservée. Ceci ne garantit pas la réexécution d’un même script deux fois.
- 53 tables publiques sous FORCE RLS. Le premier passage utilisait SET ROLE. REC04 a rejoué la preuve avec une connexion indépendante à diavicin_app. Les identités de connexion et d’exécution sont contrôlées sur chaque client, sans superutilisateur ni BYPASSRLS. Le propriétaire sert aux migrations, aux témoins de test et aux contrôles. Une connexion applicative distante reste à vérifier.
- Deux connexions concurrentes au même lot donnent un succès et un refus, une revendication, une fiche et un événement. Une insertion intersociété forcée provoque le rollback de la première insertion. Société B et contexte vide voient zéro fiche de A. Deux émissions concurrentes laissent huit codes de secours actifs, deux récupérations sur le même code donnent un seul succès. Un autre sujet ne voit aucun code.
- Sauvegarde physique après arrêt propre et restauration dans un autre répertoire. Une ligne témoin ajoutée après la copie est absente à la reprise. Le premier relevé mesurait 990 ms entre le point conservé et la panne simulée, puis 458 ms pour restaurer et contrôler. Le passage avec connexion indépendante a donné respectivement 1 654 ms et 339 ms. Le test relit aussi les deux écritures, les codes restants, les revendications et l’audit. Ces temps locaux varient. La copie reste sur la même machine. Les objectifs RPO/RTO et une sauvegarde hors site restent à valider.

## Comptabilité (état historique avant la réconciliation)

Avant DATA01, la permission INSERT faisait échouer la vérification de lecture INT-02. Les verrous de lignes sur propositions, périodes et écritures nécessitent en outre un droit UPDATE. Le contrôle local avant correction a reproduit SQLSTATE 42501 sur les trois tables. La migration DATA01 rétablit le lecteur à colonnes limitées. Les six vues ont été relues avec toutes les migrations.

Le test natif crée uniquement sur sa base jetable un rôle de preuve NOLOGIN, sans BYPASSRLS, distinct de diavicin_app. Le préparateur et le relecteur sont distincts. Un déséquilibre est refusé au commit. Une écriture de 100 centimes est persistée. Une mauvaise contrepassation est refusée puis la contrepassation exacte est persistée et les soldes reviennent à zéro. Les propositions fictives sont injectées par le banc d’essai. Aucun droit d’écriture comptable n’est accordé au lecteur par DATA01. Reste à concevoir et valider le circuit applicatif de posting, la clôture, le lettrage et les règles CGNC. Aucune migration distante appliquée lors de cette reprise.

[Verrous PostgreSQL](https://www.postgresql.org/docs/17/sql-select.html) · [Sauvegarde physique](https://www.postgresql.org/docs/17/backup-file.html) · [Matrice de suivi](TODO-RESTANT-FINALISATION.md)

## Réconciliation distante et restauration vérifiées le 2 janvier 2027

Neon FREE, branche isolée `preuve-migrations`, base `diavicin`. La branche principale de recette n'a pas été modifiée. Le catalogue initial concordait exactement avec les 17 migrations déjà présentes (277 colonnes, 281 contraintes, 32 politiques, 12 déclencheurs). Les 20 migrations manquantes ont été exécutées par transactions. Une transaction a échoué avec SQLSTATE 42501 (impossibilité de SET ROLE vers le propriétaire NOLOGIN). Les quatre scripts de fonctions ont été corrigés pour accorder temporairement SET au propriétaire de migration, sans héritage, puis le révoquer. La transaction a été rejouée avec succès. Catalogue final identique à l'installation locale :

| Objet | Nombre | MD5 de la liste ordonnée (nom et définition) |
|---|---:|---|
| Colonnes | 433 | 0bbd852b1c172855519004e62b3dc520 |
| Contraintes | 404 | b92ff9aa001ca8383e12808111f7cf96 |
| Politiques | 72 | 14024476f84cc1ee9010607b3f92975e |
| Déclencheurs | 25 | efd1f60aca9fc385ae8e5b1b5274d2ac |

55/55 tables FORCE RLS. Les quatre rôles exécutants sont NOLOGIN, NOSUPERUSER, NOBYPASSRLS, sans droit SET accordé à diavicin_app. Le rôle applicatif LOGIN est non-superutilisateur et sans BYPASSRLS. Les comptes et lignes du socle ont conservé leur cardinalité après migration (5 sociétés, 9 utilisateurs synthétiques, 10 fiches, 2 documents, 1 écriture). Le connecteur refuse la connexion explicite en diavicin_app avec INVALID_ARGUMENT. Les preuves suivantes sont donc exécutées via SET LOCAL ROLE, non comme une connexion applicative indépendante :

- Création d'un tenant A et B exclusivement fictifs, puis proposition et approbation distincte dans business_events. Première transaction annulée lorsqu'un changement de contexte A vers B a précédé les contraintes différées (23514); la version correcte conserve le contexte A jusqu'au commit. Dans une transaction indépendante, 1 écriture persistée, 1 230 centimes de débit et crédit, zéro visible pour B et sans contexte. Contrepassation et clôture validées : 2 écritures, 0 compte non soldé, période Clôturée.
- Export des lignes du seul témoin synthétique DATA01 (11 tables, 2 écritures, 4 lignes, 6 décisions), sans aucun secret ni fichier réel. Restauration et comparaison exacte de toutes les lignes dans un PostgreSQL natif 17.10 vierge, hors Neon via `tools/proof-remote-fixture-restore.mjs`. SHA-256 de l'archive de recette : `2f6c21b541f3436b16834a4cd71b3e4aef6ecc0436f579635e9ac6b6bdcf2412`. A/B et absence de contexte contrôlés. Temps de création du cluster, migrations, restauration et vérification : 1 791 ms. Archive temporaire, hors dépôt; ce n'est ni une sauvegarde complète ni un stockage hors site durable.
- `npm run proof:postgres` : 37 migrations, 55 tables protégées, reprise de jalon dans un deuxième cluster, connexion locale indépendante, 3 écritures restaurées dont celle du parcours applicatif. Point conservé à 554 ms de la panne simulée, restauration et contrôle en 379 ms, une ligne postérieure absente. Mesures locales, objectifs RPO/RTO distants encore à approuver.

Aucun paiement. Aucune connexion indépendante distante prouvée, aucune sauvegarde complète hors site opérationnelle, aucun GO Production. Les 13 portes P0 restent ouvertes.
