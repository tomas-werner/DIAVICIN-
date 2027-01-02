# DATA01 — PostgreSQL local, 2 janvier 2027

Depuis la racine, exécuter `npm ci --ignore-scripts --no-audit --no-fund`, puis `npm run proof:postgres` avec un compte local non root et PostgreSQL 17, pgcrypto, initdb et pg_ctl. Si pg_config est absent, fournir le chemin du répertoire bin par DIAVICIN_PG_BIN. L'essai crée son propre cluster éphémère sur la boucle locale. Il ignore les URL du projet. Aucun compte distant n’est requis.

## Observations sur PostgreSQL 17.10

- Manifeste de 30 migrations. Les colonnes, types, nullabilités et politiques d’une installation neuve concordent avec la reprise au jalon des 20 migrations REC03 avec une fiche fictive conservée. Ceci ne garantit pas la réexécution d’un même script deux fois.
- 53 tables publiques avec FORCE RLS et politiques actives sous SET ROLE diavicin_app, sans superutilisateur ni BYPASSRLS. Le compte d’ouverture de la connexion est le propriétaire du cluster jetable. Une connexion applicative distante séparée reste à vérifier.
- Deux connexions concurrentes au même lot donnent un succès et un refus, une revendication, une fiche et un événement. Une insertion intersociété forcée provoque le rollback de la première insertion. Société B et contexte vide voient zéro fiche de A. Deux émissions concurrentes laissent huit codes de secours actifs, deux récupérations sur le même code donnent un seul succès. Un autre sujet ne voit aucun code.
- Sauvegarde physique après arrêt propre et restauration dans un autre répertoire. Une ligne témoin ajoutée après la copie est absente à la reprise. Le dernier essai mesurait 990 ms entre le dernier point conservé et la panne simulée, puis 458 ms pour restaurer et contrôler. Le test relit aussi les deux écritures, les codes restants, les revendications et l’audit. Ces temps locaux varient. La copie reste sur la même machine. Les objectifs RPO/RTO et une sauvegarde hors site restent à valider.

## Comptabilité

Avant DATA01, la permission INSERT faisait échouer la vérification de lecture INT-02. Les verrous de lignes sur propositions, périodes et écritures nécessitent en outre un droit UPDATE. Le contrôle local avant correction a reproduit SQLSTATE 42501 sur les trois tables. La migration DATA01 rétablit le lecteur à colonnes limitées. Les six vues ont été relues avec toutes les migrations.

Le test natif crée uniquement sur sa base jetable un rôle de preuve NOLOGIN, sans BYPASSRLS, distinct de diavicin_app. Le préparateur et le relecteur sont distincts. Un déséquilibre est refusé au commit. Une écriture de 100 centimes est persistée. Une mauvaise contrepassation est refusée puis la contrepassation exacte est persistée et les soldes reviennent à zéro. Les propositions fictives sont injectées par le banc d’essai. Aucun droit d’écriture comptable n’est accordé au lecteur par DATA01. Reste à concevoir et valider le circuit applicatif de posting, la clôture, le lettrage et les règles CGNC. Aucune migration distante appliquée lors de cette reprise.

[Verrous PostgreSQL](https://www.postgresql.org/docs/17/sql-select.html) · [Sauvegarde physique](https://www.postgresql.org/docs/17/backup-file.html) · [Matrice de suivi](TODO-RESTANT-FINALISATION.md)
