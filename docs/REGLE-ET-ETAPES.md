# DIAVICIN — règle et étapes de traitement des restants

Règle Yassine (2026-12-28) : « Met ça comme une règle, termine les tâches qui restent
et étapes pour traiter cela » + « Continue et push après chaque nouvelle modification ».
Application : chaque lot non bloqué est terminé, testé, puis poussé/déployé
immédiatement (GitHub privé dès accessible ; repli Vercel production READY + SSO).
Aucun secret en clair, aucune donnée réelle, `production_authorized:false` (NO-GO)
tant que les portes P0 ci-dessous ne sont pas prouvées.

## Étapes par blocage (ordre de traitement)
1. **GitHub** — Yassine crée le dépôt privé vide `DIAVICIN` sous `tomas-werner`,
   le sélectionne dans l'installation GitHub App Muse. Ensuite : push snapshot
   complet, puis push après chaque lot. Vérification à chaque lot : recherche
   `user:tomas-werner DIAVICIN` (0 résultat au 2026-12-28).
2. **Neon FREE** — Yassine crée le projet Neon, fournit `DATABASE_URL` en saisie
   sécurisée / env Vercel chiffrée. Ensuite : migrations `db/schema.sql`,
   CRUD serveur durable, preuve RLS tenant A/B, sauvegarde restaurée.
   Code prêt : `api/_lib/db.js` (fail-closed sans URL), `api/records.js`.
3. **Admin** — e-mail admin + mot de passe choisi en saisie sécurisée (hash scrypt
   en env `DIAVICIN_ADMIN_PASSWORD_HASH`) + `DIAVICIN_SESSION_SECRET` env chiffrée.
   Ensuite : login réel, MFA TOTP (`api/_lib/mfa.js` prêt), codes de secours.
4. **Cloudinary FREE** — compte + `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET`
   en saisie sécurisée. Ensuite : upload signé (`api/cloudinary/sign.js` prêt,
   fail-closed), GED/OCR image avec validation humaine.
5. **Recette** — Yassine : parcours mobile `docs/RECETTE.md`. Muse : recette
   automatisée `npm test` à chaque lot.
6. **Production** — portes P0 `docs/PRODUCTION.md` + endpoint `/api/gates` :
   toutes vertes et prouvées, données importées par Yassine, alors seulement
   `production_authorized:true`. Vercel Hobby = personnel non commercial.
