# DIAVICIN

ERP complet en français pour société immobilière, tous les postes et toutes les fonctions : direction, foncier, projets, stock immobilier, CRM, ventes/VEFA, actes, chantier, achats, stocks, finance, comptabilité, fiscalité, banque, RH, paie, locatif, syndic, SAV, qualité, GED/OCR, BI et administration.

## État
- Version 4.5.0, OCR-01 après ERP-09 : 267/267 suites locales réussies, 13 portes P0 ouvertes ; liste maître et ordre d'exécution : [docs/TODO-MAITRE-DIAVICIN.md](docs/TODO-MAITRE-DIAVICIN.md). Aucun déploiement nouveau vérifié au 01/01/2027 ; alias historique non vérifié https://diavicin.vercel.app (connexion personnelle), production réelle NO-GO (`production_authorized:false`).
- Structure cahier des charges : 3 produits, 3 couches, IMM-01→15, CORE-01→14, navigation 10 entrées ; catalogue 29 modules / 173 formulaires / 35 postes + 115 formulaires DIAVIFIN / 1 645 champs copiés/adaptés.
- Application sans données réelles.
- Chaque formulaire affiche une ligne grisée d'exemple qui disparaît à la première saisie.
- Secrets uniquement en variables d'environnement chiffrées ; voir `.env.example` pour les noms.
- Hébergement cible FREE : Vercel + Supabase/Neon + Cloudinary.

## Test
`npm test`

- ERP-02B : [contrats banque, fiscalité, trésorerie](docs/ERP-02B-banque-fiscalite-tresorerie.md), préparés uniquement.

- ERP-03A : [chaîne commerciale et achats](docs/ERP-03A-chaines-commerciales-achats.md), préparée uniquement.

- ERP-03B : [référentiels et engagement achats](docs/ERP-03B-referentiels-engagement.md), préparés uniquement.

- ERP-04 : [stock physique et valorisation](docs/ERP-04-stock-physique.md), préparés uniquement.

- ERP-05A : [référentiel immobilier et transfert de revendication](docs/ERP-05A-immobilier-canonique.md), préparés uniquement.

- ERP-05B : [VEFA et chantier](docs/ERP-05B-vefa-et-chantier.md), préparés uniquement.

- ERP-05C : [locatif, syndic, patrimoine](docs/ERP-05C-locatif-syndic-patrimoine.md), préparés uniquement.

- ERP-06A : [192 KPI, sources et snapshots](docs/ERP-06A-kpi-sources-snapshots.md), moteur préparé et substitution locale corrigée.

- ERP-06B : [BI et contrôle de gestion](docs/ERP-06B-bi-controle-gestion.md), préparés uniquement.

- ERP-07 : [RH/paie et confidentialité](docs/ERP-07-rh-paie-confidentialite.md), préparés uniquement.

- COL-02 : [veille et métadonnées FREE](docs/COL-02-veille-et-metadonnees.md), Crossref public vérifié, OpenAlex suspendu.

- ERP-08B/C : [GED, OCR et Copilot](docs/ERP-08-ged-copilot-ia.md), contrats locaux uniquement.

- ERP-09 : [recette, exploitation et P0](docs/ERP-09-recette-exploitation-p0.md), plan local vérifiable avec npm run plan:recipe ; 13 portes ouvertes, zéro recette signée.

- OCR-01 : [scan et préremplissage métier](docs/OCR-01-scan-pre-remplissage.md). npm ci puis npm run build génèrent les assets locaux ; npm run test:ocr-engine teste les moteurs sur fixtures.
