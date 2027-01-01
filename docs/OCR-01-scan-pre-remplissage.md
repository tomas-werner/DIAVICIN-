# OCR-01 — Scan et préremplissage des champs métier
01/01/2027 — demande Yassine : le fichier scanné doit alimenter les éléments dédiés.
Base main ERP-09 f292c5a9f7f5. Production NO-GO.

## Cause et correction
- L'ancien gestionnaire public/app.js hachait le fichier, ne lisait que les fichiers texte ; les images et PDF n'étaient pas reconnus. Le transfert utilisait uniquement une correspondance exacte de noms dans le formulaire courant.
- Lecture automatique dès le choix du fichier : TXT UTF-8, JPG/PNG/WebP (Tesseract.js local), PDF (PDF.js, texte embarqué ou rasterisation/OCR page par page). Option forcer OCR ; français, anglais, arabe, combinaison FR/EN ou AR/FR. Aucun fournisseur IA, aucune API payante et aucun envoi des octets. Maximum 15 Mo, 10 pages, limite pixels, 120 s, annulation et refus des formats non pris en charge.
- Sélection explicite module/formulaire, proposition de destination si catégorie reconnaissable ; pas d'inférence de posting sur facture. Correspondance des champs exacts et alias bornés (surface/superficie, tiers, lot), validation de type, dates séparées, conflits et références multiples refusés, CIN masquée non transférée.
- Chaque donnée reconnue apparaît dans le champ dédié proposé. Un clic ouvre une nouvelle fiche préremplie en Brouillon. L'enregistrement reste une action humaine distincte ; pas de sauvegarde automatique du scan ni de document GED durable. Les champs non associés ou incertains restent à vérifier.
- Assets générés depuis package-lock par npm run build dans public/vendor/ocr (ignoré Git) : modèles LSTM locaux, worker, PDF, licences. Vercel : commande build et sortie public ; CSP même origine, autorisation WebAssembly uniquement (pas unsafe-eval général). Aucun déploiement exécuté ; ne pas lancer le script historique de déploiement inline qui ne sait pas traiter les assets binaires et vise production.

## Preuves locales
- npm run build : assets locaux générés (environ 31 Mo, modèles chargés selon langue).
- npm run test:ocr-engine : vrais moteurs sur PNG, PDF scanné et PDF texte fictifs : FAC-2027-001 et TTC 1200,00 reconnus, aucun fichier réel.
- tests/ocr-intake.test.js : mapping, date invalide, conflits, référence multiple, format, lecture texte et vrais handlers sur doubles DOM ; ouverture de fiche en Brouillon, aucun save automatique ; suite npm test 267/267 + contrôle KPI.
- Limites : navigateur Chromium indisponible localement, pas de recette visuelle / compatibilité client sur Preview, qualité arabe et documents complexes non mesurée, OCR indicatif ; la lecture d'en-tête MIME et le scan ne prouvent pas la sécurité du document. Pas de GED persistante ni de validation métier automatique. Tests synthétiques uniquement, 13 portes P0 ouvertes.

Références : https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md ; https://github.com/mozilla/pdf.js ; dépendances exactes dans package-lock.json.
