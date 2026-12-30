# DIAVICIN

ERP complet en français pour société immobilière, tous les postes et toutes les fonctions : direction, foncier, projets, stock immobilier, CRM, ventes/VEFA, actes, chantier, achats, stocks, finance, comptabilité, fiscalité, banque, RH, paie, locatif, syndic, SAV, qualité, GED/OCR, BI et administration.

## État
- Version 4.5.0 (lots 1-246), tests 245/245 suites vertes. Lots 108-242 déployés regroupés le 2026-12-30, lots 243-246 déploiement regroupé FREE si quota. Plan quotidien/demain : docs/PLAN-QUOTIDIEN-DEMAIN.md. Alias production : https://diavicin.vercel.app (SSO), production réelle NO-GO (`production_authorized:false`) tant que les portes P0 ne sont pas fermées.
- Structure cahier des charges : 3 produits, 3 couches, IMM-01→15, CORE-01→14, navigation 10 entrées ; catalogue 29 modules / 173 formulaires / 35 postes + 115 formulaires DIAVIFIN / 1 645 champs copiés/adaptés.
- Application sans données réelles.
- Chaque formulaire affiche une ligne grisée d'exemple qui disparaît à la première saisie.
- Secrets uniquement en variables d'environnement chiffrées ; voir `.env.example` pour les noms.
- Hébergement cible FREE : Vercel + Supabase/Neon + Cloudinary.

## Test
`npm test`
