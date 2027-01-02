# Architecture et preuves de recette

**2 janvier 2027 · FREE · données fictives · production NO-GO · 13 portes P0 ouvertes**

[Suivi des lots et décisions](TODO-RESTANT-FINALISATION.md) · [PostgreSQL et restauration](DATA01-PREUVES.md) · [Registre des formulaires](../tools/registry-288.mjs)

## Décision

Conserver une application modulaire et une base PostgreSQL transactionnelle. Une réservation doit enregistrer la fiche, l’affectation du lot et son audit dans la même transaction. Un seul échec annule les trois opérations. Ce choix limite aussi le nombre de services à exploiter dans l’enveloppe gratuite. Les modules existants sont repris progressivement. Plusieurs anciens écrans de préparation coexistent encore avec les nouvelles décisions.

| Frontière | Entrée et autorité | Règle |
| --- | --- | --- |
| Business, formulaires génériques | [API fiches](../api/records.js) et [registre métier](../api/_lib/record-store.js) | 119 contrats. Créateur, état, version, séparation des tâches, réservation canonique et journal chaîné. |
| Business, actes spécialisés | [API décisions](../api/operations.js) et [répartition des opérations](../api/_lib/modules/index.js) | Référentiels, administration, workflow et finance partagent un journal versionné. Habilitations RH, rattachements portail et dépôt GED disposent de fonctions ciblées. RH et GED ont des périmètres dédiés. |
| Business, comptabilité | [Lecteur](../api/finance-read.js) | Six consultations limitées aux colonnes autorisées. Les décisions de posting, contrepassation, clôture passent par une fonction à propriétaire NOLOGIN sans BYPASSRLS. Code et SQL synthétiques prouvés. CGNC, lettrage et certification restent ouverts. |
| Portail | [API Portail](../api/portal.js) | Sujet, société, type et version d’une fiche validée sont liés. Une liaison absente ou retirée coupe la consultation. |
| Administration SaaS | [API SaaS](../api/saas.js) | Administrateur SaaS, cycle contrôlé par deux opérateurs, quota déclaré, coût nul, aucun paiement. |
| Historique | [Contrôle des champs](../tools/historical-fields.mjs) | 115 formulaires et 1 645 champs indexés par ordinal. La simulation refuse les collisions, signale les manques et conserve zéro écriture. |

## Parcours d’une écriture

1. Le navigateur lie le panneau au formulaire et à l’identité courante. Les brouillons du navigateur restent locaux. Un changement de compte invalide les réponses tardives et efface le panneau. Un nouveau rendu du même formulaire conserve la saisie.
2. Le serveur valide l’origine des mutations, la session, la permission, le produit et l’identité attendue. Le serveur déduit la société du compte. L’en-tête envoyé par le navigateur sert à comparer les identités. Les décisions administratives exigent le second facteur pour la consultation, la proposition, l’approbation et le rejet.
3. [L’adaptateur PostgreSQL](../api/_lib/db.js) exige Preview et le rôle applicatif restreint, vérifie les droits de base, ouvre le contexte local de transaction et relit l’adhésion. La sécurité par ligne, ou RLS, limite les opérations à la société. Des politiques complémentaires contrôlent les sujets et les habilitations.
4. [Le moteur de décision](../api/_lib/modules/decisions.js) valide les champs, sérialise les décisions par société et domaine, contrôle la version et refuse l’auto-approbation. Il relit les dépendances lors de l’approbation. Le journal conserve le proposant et le décideur. Le dernier état approuvé reste la référence lors d’une révision en attente.
5. Les relations uniques et les déclencheurs de PostgreSQL protègent les écritures concurrentes. Une décision approuvée et son effet métier partagent la transaction. Les relances restent en file interne. Le registre des décisions, l’audit des fiches et les intentions GED ont des fonctions distinctes. L’ancrage indépendant de l’audit reste ouvert.

## Rejouer les contrôles

Utiliser Node.js 24, la racine du dépôt et des dépendances verrouillées. Les épreuves natives nécessitent un utilisateur local non root, PostgreSQL 17, pgcrypto et les exécutables initdb et pg_ctl. `DIAVICIN_PG_BIN` permet d’indiquer leur dossier. Pointer `DIAVICIN_CHROMIUM` vers Chromium si l’exécutable diffère de `/usr/bin/chromium`. Les outils natifs initialisent et suppriment leurs propres clusters sur la boucle locale. Ils ignorent les URL de base du projet.

| Commande | Preuve et limite |
| --- | --- |
| `npm ci --ignore-scripts --no-audit --no-fund` | Installation depuis le verrou. PGlite, Playwright Core et axe-core sont des dépendances de développement. |
| `npm test` | 327 commandes de test, dont le contrôle du contrat KPI. Les 192 identifiants uniques ne certifient pas les calculs métier. |
| `npm run test:all` | Exécute chaque commande de `npm test` sans filtrage, cinq workers ; le résultat indique total, succès et échecs. |
| `npm run build` puis `npm run test:ocr-engine` | Le moteur local reconnaît une image, un PDF scanné et un PDF texte fictifs. GED03 relie le moteur local à la lecture du PDF privé, contrôle SHA-256 et revue humaine. |
| `npm run proof:lots` | Les onze lots dans l’ordre, 21 fichiers ciblés. Tests avec fixtures PostgreSQL natif et connexion applicative distincte. HIST04 sans base. Chaque lot dispose d’un nouveau cluster si nécessaire. Les échecs sont regroupés et rendent la commande non valide. |
| `npm run proof:postgres` | Installation neuve et reprise, concurrence réelle, rollback, limitation des droits, écritures sous rôle de test et posting applicatif, restauration sur la même machine. Une restauration hors Neon du seul témoin synthétique est vérifiée dans DATA01. |
| `npm run proof:browser` | Chromium et PGlite sur une origine fictive interceptée. |
| `npm run proof:browser -- --postgres` | Même navigateur avec PostgreSQL natif. Les gestionnaires de décisions, finance, portail, SaaS et GED/ops03 sont exécutés et les transactions persistées. L’authentification et le transport HTTP sont simulés. |

## Lecture des résultats

- Les 119 formulaires génériques ont chacun franchi création, édition, soumission et approbation distincte. Chaque auto-approbation est refusée et la société témoin ne voit rien. Le bilan comporte 476 événements d’audit et cinq réservations. Les 54 formulaires spécialisés refusent les lectures et créations génériques.
- Chromium a activé les 173 formulaires natifs et vérifié le panneau spécialisé ou l’accès générique attendu. La navigation est automatisée. Le scénario Tiers et les parcours spécialisés ajoutés en REC04 exercent le panneau, le gestionnaire serveur et le stockage. Le contrôle de société témoin reste systématique dans les tests ciblés.
- Les deux états de Tiers, à 1 366 et 390 pixels, ainsi que le panneau SaaS à 390 pixels, passent le contrôle de débordement et les règles automatisées WCAG 2.0 et 2.1 A et AA d’axe-core. L’ouverture au clavier est exercée. Lecture d’écran, navigation complète, appareil physique et acceptation humaine restent à faire.
- Neuf formulaires historiques portent un signal de source incomplète. Chaque décision de conservation en brouillon, fusion ou archivage logique doit être accompagnée d’une provenance validée. Aucun import n’est déclenché.

## Avant toute recette distante

Comparer sur la branche isolée l’état du schéma au [manifeste](../db/migrations.json). Les scripts de migration suivent un ordre précis et leur réexécution aveugle est exclue. Les tests locaux ne modifient ni la base distante ni ses droits.

Réserver les fonctions à une Preview isolée. Vérifier le SHA déployé, deux sociétés fictives, les rôles distincts et les variables dans l’interface sécurisée. En particulier, `DIAVICIN_DB_PREVIEW_ENABLED` et `DIAVICIN_OPERATIONS_PREVIEW_ENABLED` contrôlent l’accès aux décisions. Le portail et le SaaS disposent de leurs propres indicateurs. Le parcours téléphonique MFA, la connexion applicative distante et le stockage durable d’une sauvegarde complète hors site restent à prouver. Neon FREE preuve-migrations a 37 migrations réconciliées et 55 tables FORCE RLS. La tentative de déploiement Preview sur Vercel a été bloquée car la cible sûre n’était pas établie. Aucune promotion production. Conserver pour chaque porte le SHA, l’environnement, le scénario accepté, le refus observé et le résultat expurgé. Aucun secret, facteur ou dossier réel dans les traces.

## Fondements et portée

- La [revue systématique de Future Internet](https://www.mdpi.com/1999-5903/17/11/496) décrit les monolithes modulaires et les limites des données disponibles. [L’inventaire ERPNext sur GitHub](https://github.com/frappe/erpnext/blob/develop/erpnext/modules.txt) fournit un exemple de découpage métier. Le choix de DIAVICIN tient à ses transactions et à ses moyens d’exploitation. Aucun code tiers n’a été recopié.
- Les travaux de [Bailis et coll. sur les invariants transactionnels](https://www.vldb.org/pvldb/vol8/p185-bailis.pdf) motivent la distinction entre opérations indépendantes et opérations qui nécessitent une coordination. La double réservation est vérifiée avec deux connexions natives. [PGlite](https://github.com/electric-sql/pglite/blob/main/packages/pglite-socket/README.md) reste utile aux tests isolés.
- Un [retour de praticien sur Reddit](https://www.reddit.com/r/Database/comments/1yad9bm/testing_rowlevel_security_and_checkthenact_race/) suggère de contrôler les fuites de contexte. Cela motive les essais A/B et sans contexte. Les références techniques sont les documentations PostgreSQL sur [les politiques de lignes](https://www.postgresql.org/docs/17/ddl-rowsecurity.html), [les verrous](https://www.postgresql.org/docs/17/sql-select.html) et [la restauration physique](https://www.postgresql.org/docs/17/backup-file.html).
- Les [recommandations du W3C](https://www.w3.org/WAI/test-evaluate/) guident la séparation entre contrôle automatisé par [axe-core](https://github.com/dequelabs/axe-core) et évaluation humaine.
