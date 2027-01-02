# DIAVICIN — Reprise des portes P0, 2 janvier 2027

**FREE, données exclusivement synthétiques, Postman arrêté, production NO-GO. 0/13 portes fermées.** Une preuve locale ou une simulation n'est pas une recette distante. Aucun changement de visibilité du dépôt, aucune promotion ou configuration de production.

## Exécution et résultats

| Porte | Preuve obtenue | Condition restante |
|---|---|---|
| P0-01 Identité | HTTPS local, gestionnaires par défaut, identité synthétique réelle, cookie signé, contrôles de rôle et identité Preview obligatoire | Login sur Preview actualisée, matrice métier et liaison identité/société approuvées |
| P0-02 Base | CRUD persistant via connexion PostgreSQL 17 TLS distincte ; 37 migrations sur branche Neon de preuve | Connexion indépendante et CRUD depuis Preview, redémarrage distant |
| P0-03 RLS | 55 FORCE RLS ; refus de lecture inter-sociétés et vérification du rôle d'application local | Répéter avec le compte distant indépendant, contexte absent et droits négatifs |
| P0-04 Sessions | Révocation individuelle/globale, récupération concurrente, limiteur ; 7 sessions et 3 événements de sécurité persistants | Recette distante après configuration sécurisée ; appareils réels et comportement distribué |
| P0-05 MFA | TOTP et anti-rejeu, codes de récupération, révocation sur PostgreSQL | Enrôlement physique et récupération en Preview |
| P0-06 Vente | Deux requêtes HTTP simultanées, 201/409, une attribution et audit durable | Répéter en Preview, valider le référentiel canonique des lots |
| P0-07 Audit | Chaîne persistante Neon et témoin d'ancrage GitHub ; anti-altération, suppression, réhachage, troncature testés | Ancrage récurrent dans une autorité indépendante ; vérifier l'exhaustivité des actions et rollback sur Preview |
| P0-08 Comptabilité | Posting, six lectures, clôture, contrepassation et isolation sur PostgreSQL natif et Neon de preuve | Référentiel CGNC/paie, lettrage, approbation métier et parcours Preview |
| P0-09 GED | PDF privé synthétique, SHA-256, contrôle version/accès, OCR local intégré et classement ; refus A/B | Stockage autorisé, analyse/quarantaine des fichiers, politique de confidentialité, recette distante et humaine |
| P0-10 Sauvegarde | Copie distante isolée de 55 tables, empreintes égales ; retour à un état local complet authentifié et chiffré | Archive distante complète hors fournisseur, conservation durable indépendante, gestion de clé et objectifs RPO/RTO validés |
| P0-11 GitHub | Publication limitée au code et preuves synthétiques ; contrôle statique ciblé des signatures de secrets | Décision visibilité, protection de branche et scan exhaustif incluant historique |
| P0-12 Recette | 173 écrans Chromium, API et PostgreSQL natif ; authentification/transport simulés pour cette recette navigateur, distincte du test HTTPS réel | Preview au SHA courant, téléphone physique, accessibilité et acceptation humaine |
| P0-13 FREE | Plans Neon FREE/Vercel Hobby vérifiés, garde des quotas à échec fermé | Relevés complets plateforme et confirmation conditions d'exploitation ; aucune dépense |

## P0-07 : témoin cryptographique indépendant de la base

Sur la branche isolée Neon `preuve-migrations`, deux fiches synthétiques et deux événements ont été insérés puis relus lors d'une transaction distincte sous `SET LOCAL ROLE diavicin_app`. Le tenant B ne voit aucun événement du tenant A ; UPDATE, DELETE, TRUNCATE, TRIGGER et UPDATE par colonne ne sont pas accordés au rôle applicatif. Le témoin [P0-AUDIT-ANCHOR.json](P0-AUDIT-ANCHOR.json) contient uniquement la longueur, la séquence et la tête SHA-256, sans données de lignes. Le script `tools/p0-audit-anchor.mjs` vérifie le préfixe scellé et autorise seulement un suffixe valide. Une chaîne falsifiée et réhachée n'est pas équivalente au témoin. Le dépôt rend le témoin indépendant de l'écriture SQL, mais pas d'un administrateur capable de réécrire Git : organiser une autorité indépendante et un ancrage périodique. Aucun export de tables d'identité.

## P0-10 : deux preuves distinctes

1. Neon FREE : création avec réglages par défaut de la branche isolée `preuve-p0-restauration-20270102` (br-winter-moon-bh2t9ou6), issue de `preuve-migrations` au LSN 0/1E1C9A8. Les 55 tables du schéma public concordent entre source et copie (106 lignes au total, empreintes SHA-256 du contenu trié, empreinte du manifeste b39abf2cbc84a3551fab529976c60a72952e07e50a4d39fde95b12888356dfde). 433 colonnes, 404 contraintes, 72 politiques, 25 déclencheurs concordants ; 55 FORCE RLS ; deux postings et clôture du témoin A, zéro lecture B, même tête d'audit. C'est une copie chez le même fournisseur, pas une sauvegarde hors site. La branche `recette` est intacte. Le réglage personnalisé de suspension a été refusé HTTP 412 ; pas de contournement de la limite du plan.
2. PostgreSQL 17 natif : archive physique à froid intégrale du cluster synthétique, AES-256-GCM avec clé éphémère, IV neuf et en-tête authentifié ; authentification intégrale avant extraction. `npm run proof:p0-backup` : 55 tables, 33 lignes, toutes empreintes exactes après restauration ; une écriture postérieure au point de sauvegarde perdue comme prévu ; A/B et postings vérifiés ; altération rejetée avant arrêt de la source. Archive 5 500 867 octets, SHA-256 fcfa45c578e181eafc894496ba443f55b4122f756f500df44b8321bc8bdbdbd1 ; manifeste 3836711a7aaf6760d6da96872952d154270981e95daad867f8cdac9f76bb1648. Mesures locales RPO 1 536 ms et RTO 995 ms, non des garanties de service. Archive supprimée et clé effacée après la preuve.
3. L'export intégral distant hors Neon a été refusé pour les tables sensibles d'identité/session/récupération/sécurité ; aucun export intégral réalisé ou contourné. Le précédent export du sous-ensemble comptable de 11 tables et sa restauration hors Neon restent distincts.

## P0-11 : contrôle de publication

Contrôle statique ciblé de 796 fichiers existants et proposés : aucun fichier manquant, aucun motif de clé privée PEM, jeton GitHub, clé AWS, jeton Stripe live ou URI PostgreSQL avec identifiants littéraux. Ce contrôle ne remplace pas un scanner complet à entropie ni le scan de l'historique. Dépôt public inchangé. Aucun facteur, mot de passe, clé de sauvegarde, fichier réel ou archive brute publié.

## P0-13 : garde FREE

[Relevé expurgé](P0-FREE-OBSERVATION.json) obtenu sur les comptes connectés : Neon FREE et Vercel Hobby, 4 branches sur 10, limite logique 1 GiB, historique de restauration 6 h, taille logique branche 33 824 768 octets et taille SQL 11 206 656 octets. Ces tailles ne mesurent pas la consommation totale du projet. Temps actif signalé 5 180 s, CPU signalé 0 s ; ni l'un ni l'autre ne prouve des CU-heures consommées nulles. Sept métriques de facturation restent inconnues. Le garde `tools/p0-free-guard.mjs` refuse les relevés non vérifiés/périmés, les métriques inconnues ou saturées et l'usage non commercial non confirmé ; alerte dès 80 %, bloque à 100 %, ne délivre jamais d'autorisation Production ou de paiement. Le relevé actuel déclenche le refus attendu (code 2), sans supposer que l'usage inconnu vaut zéro. Vercel Hobby est réservé à l'usage personnel non commercial.

## Tests finaux exécutés

- `npm run proof:p0-http` : HTTPS/TLS PostgreSQL, login réel de comptes synthétiques, MFA anti-rejeu, révocations et récupération concurrente, RLS, réservation concurrente ; 1 attribution, 3 audits, 7 sessions, 3 événements sécurité.
- Tests ciblés ancre, enveloppe AES-GCM (altération, troncature, mauvaise clé), garde FREE et registre P0 : réussis.
- `npm run test:all` : **330/330** commandes réussies. Correction préalable du test ADM01 instable (horodatage unique).
- `npm run proof:lots` : succès, 21 fichiers ciblés couvrant les onze lots FIN01 à REC04.
- `npm run proof:browser -- --postgres` : Chromium 158, 119 génériques et 54 panneaux spécialisés ; 52 combinaisons API tracées ; zéro erreur navigateur, trois contrôles axe-core sans violation, aucun débordement sur 1366/390 px. Transport et session simulés uniquement pour la recette navigateur.
- `npm run build`, `npm run test:ocr-engine` : réussis (FR/EN/AR, PNG, PDF texte/scanné fictifs).

## Recherche et décisions d'architecture

- [pgBackRest (GitHub)](https://github.com/pgbackrest/pgbackrest) : modèle de sauvegardes vérifiables, dépôts multiples et séparation source/restauration. Pas installé sur Neon, dont l'hôte est géré ; pas de copie de code.
- [PostgreSQL 17 — pg_verifybackup](https://www.postgresql.org/docs/17/app-pgverifybackup.html) et [pg_dump](https://www.postgresql.org/docs/17/app-pgdump.html) : contrôle d'intégrité sans remplacer la restauration réelle. Le test ici est une archive physique à froid et un vrai redémarrage, pas une exécution de pg_verifybackup ou pg_dump.
- [Schneier et Kelsey, USENIX Security 1998, Cryptographic Support for Secure Logs on Untrusted Machines](https://www.usenix.org/conference/7th-usenix-security-symposium/cryptographic-support-secure-logs-untrusted-machines) : résistance à l'altération des journaux, principe de séparation de la preuve et de la source, sans prétendre implémenter intégralement leur protocole.
- [USENIX LISA, Further Torture: More Testing of Backup and Archive Programs](https://www.usenix.org/conference/lisa-03/further-torture-more-testing-backup-and-archive-programs) : restaurations réellement testées.
- [Reddit /r/devops : tests de restauration](https://www.reddit.com/r/devops/comments/1v0m5nh/does_anyone_actually_test_their_database_restores/) et [retour d'expérience](https://www.reddit.com/r/devops/comments/1wln0gf/do_you_really_test_your_backup/) : pistes pratiques non normatives ; préférer les tests reproductibles aux affirmations.
- [Neon plans](https://neon.com/docs/introduction/plans), [Vercel Hobby](https://vercel.com/docs/plans/hobby), [conditions Vercel](https://vercel.com/legal/terms) : plafonds à revérifier à chaque relevé ; aucun passage de plan.

## Blocages exacts, sans confondre technique et décision personnelle

**Technique distant :** le connecteur a refusé une connexion indépendante Neon avec le rôle d'application (INVALID_ARGUMENT). Les anciens tests distants sous SET LOCAL ROLE n'y suppléent pas. L'appel de déploiement Vercel avec cible preview a renvoyé 400 ; aucune cible Production ou cible implicite de main utilisée. Dernier déploiement READY connu dpl_BRDVFG75FpKyjT3RukF4MY6xYGWu au SHA 7f2c0d5e08bc231ad8a4cd871b0754e193a0cd4f2e5dc9006c3616000146ef5e, pas au SHA actuel. L'export distant intégral est refusé ; seule une solution isolée et autorisée, sans tables sensibles non autorisées, peut être étudiée. Les métriques complètes de consommation sont indisponibles.

**Décisions de Yassine / responsables métier :** choisir et autoriser une Preview isolée uniquement, configurer le compte d'application et identités en interface sécurisée (aucune valeur dans Git ou chat), enrôler le téléphone MFA et réceptionner l'interface ; approuver référentiels CGNC/paie, matrice des rôles/habilitations, rapprochement commercial, lots canoniques et correspondances portail ; arbitrer 115 formulaires historiques et fournir neuf sources manquantes DVF-035, 107, 109–115 dans un espace privé ; approuver stockage/quarantaine GED et règles de conservation, autorité d'ancrage, destination hors site et objectifs RPO/RTO ; décider visibilité/permissions GitHub et confirmer l'éligibilité non commerciale de l'environnement gratuit avec relevés réels. Aucun arbitrage métier inventé, aucune donnée réelle saisie.

Toutes les portes P0 restent ouvertes ; aucune autorisation de production.

### Correctif P0-09 — garde des octets
Le chemin de revue reconstruisait auparavant le PDF attendu en l'absence du fichier privé. Il échoue désormais explicitement ; la migration `p0-ged-bytes-preview.sql` impose la présence des octets et l'égalité avec le PDF canonique, même via SQL direct. La politique de classement exige aussi les octets pour les anciennes revues. Tests natifs GED ciblés réussis, incluant insertion SQL sans fichier et référence fausse. Cette protection stricte concerne exclusivement les fixtures autorisées ; elle n'est pas un antivirus de fichiers arbitraires. Sources : [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [ClamAV scanning](https://github.com/Cisco-Talos/clamav-documentation/blob/main/src/manual/Usage/Scanning.md), [A Structural and Content-Based Approach for a Precise and Robust Detection of Malicious PDF Files](https://iris.unica.it/handle/11584/104963). Connexion distante refusée INVALID_ARGUMENT, migration 38 non réconciliée à distance.
