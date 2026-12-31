# DIAVICIN — Plan quotidien et travaux de demain

## Routine quotidienne (chaque jour, jusqu'à production ou pause/arrêt explicite de Yassine)
1. Vérifier d'abord : pause/arrêt DIAVICIN ? déploiement déjà fait ? état GitHub main et alias Vercel.
2. Lister les travaux du jour avant exécution dans `docs/TRAVAUX-AVANT-CHAQUE-TACHE.md` (CDC conventionné + brainstorm conservés).
3. Exécuter les éléments restants non bloqués en lots ; après chaque lot : suite complète verte, scan secrets ciblé 0, journal LOTS/état, push GitHub DIAVICIN- du lot, tête distante vérifiée.
4. Déploiement Vercel regroupé FREE uniquement si quota disponible (aucun paiement, arrêt net si 402, reprogrammer à la fenêtre suivante) ; vérifier READY + SSO 302 sur https://diavicin.vercel.app.
5. Bilan court à Yassine : effectué / restant / travaux de demain, tests/version, liens GitHub et pré-production, production NO-GO tant que portes P0 ouvertes.
6. Ne jamais : donnée réelle, secret en clair, écriture/envoi/décision automatique, taux/seuil inventé (nd motivé).

## Travaux de demain — jeudi 2026-12-31 (ordre)
1. Vérifier alias déployé (lots 243-246) READY/SSO et tête GitHub.
2. Continuer restants non bloqués : persistance préparée CRUD 173+115 (contrats requêtes tenant), verrou période/posting, snapshots KPI alimentation, recette écrans signable par fiche.
3. Préparer saisies sécurisées (noms seuls) : Neon DATABASE_URL ; admin DIAVICIN_ADMIN_EMAIL / DIAVICIN_ADMIN_PASSWORD_HASH / DIAVICIN_SESSION_SECRET ; Cloudinary CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET — saisie par Yassine uniquement.
4. Si saisies faites : migrations, CRUD durable, RLS FORCE tenant A/B prouvée, login réel + MFA téléphone, upload Cloudinary prouvé, restauration RPO/RTO.
5. Décision Yassine : renommage GitHub DIAVICIN sans tiret et/ou passage en privé (dépôt actuel public).
6. Recette mobile/accessibilité par Yassine, arbitrages ADR-005 à 009, preuves PR/UAT/SEC/NFR.
7. Déploiement regroupé FREE du jour si quota, bilan effectué/restant/demain.


## ROAD-01 — Réconciliation 31/12/2026
Le registre courant est [TODO-MAITRE-DIAVICIN.md](TODO-MAITRE-DIAVICIN.md) ; l'état historique ci-dessus est conservé. ERP-00/00B-C-D, UX-P1, COL-01, ERP-01A/B/C rapprochés avec main 05b1608b, 249/249 suites lors d'ERP-01C, 13 portes P0 ouvertes. Prochain ordre : ERP-01D contrats 288 formulaires / recette DB / CRUD, ERP-02..10 selon dépendances. Aucun déploiement, secret ou donnée réelle. Preview Vercel bloquée connexion personnelle. Postman arrêté.
