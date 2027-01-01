# INT-AUTH04 — Récupération MFA à usage unique

01/01/2027. Préproduction fictive et FREE. La dépendance `@electric-sql/pglite` est déjà déclarée dans `package.json` et `package-lock.json`; le runner courant ne l'a pas en cache et l'accès au registre npm est indisponible. L'alternative utilisée est la branche Neon non par défaut `preuve-migrations`, sur le projet FREE de recette. La branche par défaut `recette` n'a pas été modifiée.

## Code et protections
- Codes générés à 128 bits, formatés et hachés SHA-256 avant stockage. Un code est consommé par un seul `UPDATE ... WHERE consumed_at IS NULL AND revoked_at IS NULL`, puis la même transaction révoque les sessions antérieures, enregistre la nouvelle session et journalise l'événement sans code ni facteur.
- Renouvellement protégé par session MFA active, mot de passe, origine et identité attendue. Les codes antérieurs sont révoqués; les nouveaux sont rendus une fois avec `Cache-Control: no-store`.
- Limiteur PostgreSQL par empreinte HMAC de l'adresse normalisée, huit essais par fenêtre de quinze minutes, purge après vingt-quatre heures. L'adresse, le mot de passe et le code ne sont pas écrits dans la table de limitation.
- `auth_recovery_codes`, `auth_recovery_attempts` et `auth_security_events` ont RLS et FORCE RLS. La seule table globale ne contient que l'empreinte HMAC, la fenêtre et le compteur. Codes et événements sont append-only; les transitions de code sont monotones.
- Les routes recovery et émission de codes sont Preview uniquement; le rôle produit Business est vérifié. Aucun effet métier ni aucune promotion Production.

## Preuves exécutées
- Tests Node ciblés : `tests/auth.test.js`, `tests/mfa.test.js`, `tests/sessionmfa237.test.js`, `tests/routeguard239.test.js`, `tests/int-auth04-recovery.test.js` — tous verts. Syntaxe contrôlée avec `node --check` sur les modules modifiés; `package.json` valide.
- PostgreSQL 17 réel, branche `preuve-migrations` : migrations AUTH02 (pré-requis absent) puis AUTH04 exécutées; contrôle `FORCE RLS` et rôle `diavicin_app` sans superuser/BYPASSRLS; fixtures seulement synthétiques.
- Essai du code SQL d'usage unique : première consommation acceptée, rejeu refusé, code de l'autre tenant invisible et non consommable. Deux transactions concurrentes ciblant le même code ont rendu une seule ligne au total (une acceptée, l'autre refusée).
- Session : deux anciennes sessions révoquées et une nouvelle active. Le tenant B reste isolé. Le contexte absent ne lit aucune session ni aucun code.
- Limiteur : essais 1 à 8 acceptés, le neuvième refusé; une fenêtre expirée revient à 1. L'audit ne possède aucune colonne de facteur ou de code.

## Limites et restant
La suite complète `npm test` n'a pas été exécutée : `npm ci --offline` échoue `ENOTCACHED` sur `zlibjs`, et les tests PGlite de lots antérieurs ne démarrent pas localement. Les preuves PostgreSQL ci-dessus portent sur migration, isolation, consommation concurrente, révocation et limiteur; elles ne constituent pas une recette de login Vercel Preview avec téléphone. Les 13 P0 restent ouvertes; production NO-GO. Restent l'enrôlement téléphone réel par Yassine, la saisie sécurisée des identités/variables Preview, l'inspection/approbation de la branche de recette et les preuves de déploiement Preview.
