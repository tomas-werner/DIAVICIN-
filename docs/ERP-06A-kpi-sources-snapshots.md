# ERP-06A — 192 KPI, sources et snapshots contrôlés
31/12/2026 — Préservation des 192 KPI déjà validés par Yassine, des 15 domaines et 21 champs du dictionnaire. Aucune nouvelle définition ni seuil réel.

- `tools/generate-kpi-contract.mjs` produit le contrat serveur depuis `public/kpidict.js`, empreinte SHA-256 et version KPI-2026-12-29-v1. Vérification anti-dérive dans la suite.
- `api/_lib/kpi-bound-snapshot.js` : opérateurs des définitions, contrat strict des sources par variable, mapping/version approuvés sur formulaires natifs (champ numérique existant ou count), tenant/périmètre/période, sélection exhaustive attestée, date/fraîcheur, fiches validées et versionnées, refus doublons, empreinte source et traçabilité, seuil approuvé proposé uniquement.
- ND distinct de zéro ; absence/mapping/source incomplète/valeur inconnue/fraîcheur/dénominateur zéro motivés. Zéro possible seulement sur une énumération explicitement complète ou un zéro réel. Agrégations numériques en entiers à 8 décimales puis Number pour calcul analytique (pas une écriture comptable). Aucun calcul par eval, envoi ni persistance.
- Correction UI réelle `public/kpiforms.js` : une soustraction ou MAX(a−b;0) avec b=0 ne doit pas être ND ; substitution avec opérateur correct, valeur absolue explicite. Formules du dictionnaire inchangées.
- Tests : parité sur les 192 définitions, cas zéro et ND, sources incomplètes, statut, mapping, doublons, isolation, seuil, aucune valeur fabriquée. Les exemples utilisent des champs publics et des entrées entièrement fictives ; ce n'est pas le mapping métier des 192 KPI réels.

Restant : 192 mappings source→formules à valider avec responsables, unités et critères d'extraction métier (compte, filtre, agrégats, champs spécialisés), extraction SQL autoritative et contrôle de complétude, preuves de mesure et d'alerte, stockage immutable/historique, rapprochement CGNC, drill-down selon RBAC et Preview. Aucun seuil réel, aucun snapshot réel créé.
