# DIAVICIN — Revue complète avant suite (lot 125, 2026-12-29)

Demande Yassine : avant de passer à la suite, tester et revoir tous les
éléments présents, corriger, puis préparer les points suivants. Travaux
listés avant exécution dans `docs/TRAVAUX-AVANT-CHAQUE-TACHE.md` (lot 125).
Aucun déploiement tenté : limite Vercel FREE supposée fermée, aucun paiement,
lot regroupé avec 108-124. Alias production inchangé : lot 107,
https://diavicin.vercel.app, SSO. Production NO-GO,
`production_authorized:false`, aucune donnée réelle, aucun secret.

## Vérifié
- Structure CDC : 3 produits (Business / SaaS Administration / Portails),
  3 couches (socle CORE / immobilier IMM / extensions), IMM-01→15,
  CORE-01→14, navigation 10 entrées, 29/29 modules classés, fiche commune
  9 blocs, statuts financiers, fiche écran 13 rubriques, gabarits, entités
  13 domaines, 3 modèles SQL distingués, RBAC+ABAC local, recette/preuves.
- Catalogue : 29 modules / 173 formulaires / 35 postes, aucun doublon
  module/formulaire, champs métier 29/29 modules.
- Formulaires DIAVIFIN copiés : 115 formulaires / 1 645 champs / 20 familles,
  447 requis, 470 lecture seule, aucun code/champ dupliqué, modes
  essentiel/détail/expert tous rendus.
- Lots 0-124 : suite automatisée complète, syntaxe de tous les JS publics,
  API et outils, 119 scripts référencés sans manquant ni doublon, 277 ids
  HTML sans doublon, aucun id DOM référencé manquant, smoke navigateur
  simulé des 119 scripts (0 erreur, 101/105 vues rendues ; recherche
  globale, échéancier, audit et rapport sont interactifs), fuzz des moteurs
  avec saisies vides/malformées, revue API/auth/workflow/sauvegarde/CSV/
  pagination/accessibilité/schéma SQL/documentation.

## Bugs prouvés et corrigés (lot 125, version 1.5.1)
1. Favoris comptés comme saisies métier dans KPI/vues/boîte d'approbation :
   `allEntries` ne retient plus que module+formulaire du catalogue et des
   enregistrements objets ; données locales corrompues ignorées sans crash
   (saisies, audit, favoris, historique).
2. Permission de transition API incomplète : un editor pouvait approuver via
   `/api/records` ; permission par transition désormais exigée côté serveur.
   Même garde locale pour soumettre/approuver/rejeter/retourner/clôturer/
   annuler.
3. Sauvegarde locale incomplète : les brouillons des 115 formulaires
   DIAVIFIN n'étaient ni exportés ni restaurés, et la restauration ne
   remplaçait pas l'ancien état ; corrigé, autres clés préservées.
4. Export CSV : neutralisation des formules tableur (`=`, `+`, `-`, `@`),
   BOM/UTF-8 et fins de ligne CRLF sur l'export du formulaire et global.
5. Pagination bloquée à la première page de 50 : boutons page
   précédente/suivante, compteur exact, retour page 1 au changement de
   module/formulaire/filtre/tri.
6. « Soumettre la sélection filtrée » soumettait tout le formulaire :
   limité désormais aux lignes filtrées brouillon/rejetées.
7. Portes production trompeuses : base/Cloudinary/MFA passaient à « ok » sur
   simple présence de variables ; désormais `configured` séparé de `ok`
   (prouvé), NO-GO maintenu. Version health alignée 1.5.1.
8. Schéma SQL initial durci avant migration : tenant obligatoire, contrôles
   rôle/statut/JSON/SHA-256, idempotence par tenant (plus d'unicité globale
   inter-tenants), FK document composite même tenant, `updated_at` par
   trigger. Aucune migration prouvée à ce stade.

## Limites confirmées (pas des bugs locaux)
- Saisies locales navigateur ; CRUD serveur durable, FK/RLS tenant A/B,
  modèle 162 migré, RBAC+ABAC enforcement, produits réellement distincts,
  posting/portails/paie-fiscal/BI serveur et preuves restent à prouver.
- Recette par fiche écran signée = 0 ; recette mobile/accessibilité par
  Yassine toujours requise. Rendu des 105 vues à mesurer avec volume réel
  local avant optimisation (lot 130 préparé).
- Portes P0 externes inchangées : GitHub privé `DIAVICIN` à créer/
  sélectionner, Neon/admin-session/Cloudinary en saisie sécurisée, recette
  mobile, données réelles importées par Yassine après portes fermées,
  Vercel Hobby personnel non commercial.

## Points suivants préparés
Travaux avant chaque tâche listés dans `docs/TRAVAUX-AVANT-CHAQUE-TACHE.md` :
126 portails demandes, 127 SaaS facturation préparée, 128 immobilisations
cessions, 129 contrôle de gestion scénarios versionnés, 130 performance/
accessibilité, puis déploiement unique lots 108-125 dès fenêtre Vercel FREE
ouverte avec vérification READY/SSO.
