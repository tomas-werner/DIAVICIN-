# Portes P0 DIAVICIN — préparation sans secret (lot 236)

Production NO-GO, `production_authorized:false`. Aucune valeur dans ce fichier,
le chat ou GitHub : saisie sécurisée / variables d'environnement chiffrées Vercel
uniquement, noms seuls ci-dessous. Déploiement regroupé programmé 08 h 45 non doublé.

## 1. Neon FREE
- À fournir en saisie sécurisée : `DATABASE_URL`.
- Ensuite seulement : migrations `db/schema.sql` puis `db/rls-force-proof.sql`,
  CRUD durable 173+115 formulaires, FK/modèle 162, preuve RLS tenant A/B,
  sauvegarde restaurée avec RPO/RTO mesurés. Configuré ≠ prouvé.

## 2. Admin / session / MFA
- À fournir en saisie sécurisée : `DIAVICIN_ADMIN_EMAIL`,
  `DIAVICIN_ADMIN_PASSWORD_HASH` (hash scrypt, jamais le mot de passe en clair),
  `DIAVICIN_SESSION_SECRET`.
- Ensuite seulement : login réel, enrôlement MFA TOTP sur téléphone de Yassine,
  codes de secours hachés, révocation sessions/appareils prouvée.

## 3. Cloudinary FREE
- À fournir en saisie sécurisée : `CLOUDINARY_CLOUD_NAME`,
  `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- Ensuite seulement : upload signé prouvé, GED/OCR multi-pages validation
  humaine, quarantaine/antivirus, signatures/preuves, CNDP.

## Restant après saisies
Preuves serveur réelles, recette mobile/accessibilité signée par Yassine,
arbitrages ADR-005→009, décision GitHub privé/renommage, données réelles
importées par Yassine seulement après portes fermées. Vercel Hobby personnel
non commercial, FREE uniquement, aucun paiement.
