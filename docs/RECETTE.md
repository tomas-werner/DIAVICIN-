# DIAVICIN — recette (2026-12-28)

Automatisée : `npm test` — 124 suites au lot 125 (structure CDC, catalogue, formulaires DIAVIFIN 115/1 645, auth/workflow, KPI/BI, OCR, sauvegarde, CSV, pagination, recette a11y/mobile, revue avant suite).

## Parcours à vérifier par Yassine sur mobile
1. Ouvrir https://diavicin.vercel.app (connexion Vercel SSO), vérifier en-tête + badges.
2. Navigation modules (recherche), ouvrir un module immobilier (Stock, Ventes & VEFA).
3. Nouvelle saisie : champs métier du module, Référence/Libellé requis, HT/TVA → TTC calculé.
4. Soumettre → Approuver/Rejeter (motif), boîte d'approbation dans l'en-tête du module.
5. KPI/BI : compteurs et barres par statut se mettent à jour après saisie.
6. OCR : coller un texte de facture → Analyser → vérifier champs/confiance → Approuver (préremplissage) ou Annuler tout.
7. Export CSV du formulaire.
8. Structure CDC : navigation 10 entrées, codes IMM/CORE, fiche 9 blocs ; formulaires DIAVIFIN : recherche, champs essentiel/détail/expert, brouillon local.
9. Pagination page précédente/suivante, soumission de la sélection filtrée seulement, sauvegarde/restauration incluant les brouillons DIAVIFIN.
10. Zoom 200 %, navigation clavier (Tab), lien « Aller au contenu ».

## Limites connues (honnêtes)
- Saisies locales au navigateur tant que Neon `DATABASE_URL` n'est pas fournie (saisie sécurisée).
- OCR image : extraction depuis texte OCR collé/fichier texte ; moteur OCR image (Tesseract/Cloudinary) après clés Cloudinary en saisie sécurisée.
- Login réel après e-mail admin + hash + secret de session en variables chiffrées.
- Production réelle NO-GO, `production_authorized:false`, Vercel Hobby personnel non commercial.
