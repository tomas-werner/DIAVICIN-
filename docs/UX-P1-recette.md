# UX-P1 — Corrections de densité, contrastes et responsive

Date : 2026-12-31. Base auditée : e7cd927c08e20d34675638c175dad00302c38b0a357c556cede761274dc1b9ae, dépôt public tomas-werner/DIAVICIN-. Aucune donnée réelle, aucun secret, aucune copie nouvelle depuis DIAVIFIN, aucun changement de droits, flux, API métier ou portes P0.

## Mesures avant/après

| Critère | Avant | Après | Nature de la preuve |
|---|---:|---:|---|
| Ligne grisée, texte sur fond #f1f3f5 | #8a97a1 : 2,69:1 | #53636e : 5,59:1 | Calcul sRGB WCAG des couleurs CSS, cible ≥ 4,5 |
| Bordure sur fond de champ blanc | #cbd5dc : 1,49:1 | #667783 : 4,63:1 | Calcul sRGB WCAG, cible ≥ 3 |
| Largeur minimale forcée des tableaux | 760 px / 640 px à ≤480 px | 0 px | CSS ; tableaux simples en cartes étiquetées à ≤820 px |
| Entrées de navigation / modules | 10 / 29 | 10 / 29 | Contrat catalogue ; groupes dépliables, groupe courant visible sur desktop, navigation repliable mobile |
| Fiche commune | 9 blocs de référence, dialogue en grille plate | 9 fieldsets, 173 formulaires et 3 826 contrôles sans perte ni doublon, maximum 33 par formulaire | Tests statiques et fonctionnels Node ; en-tête/actions hors zone des champs défilante |
| Cartes existantes | 218 | 218 | Comptage HTML ; sélection de formulaire et liste près du titre ; KPI conservés ; outils secondaires repliables avec recherche |
| Identifiants HTML dupliqués | 0 | 0 | Test Node |

La ligne exemple reste grisée, italique, sans donnée réelle. Les tableaux simples gardent les rôles/tableaux d'origine, leurs en-têtes sémantiques et les étiquettes par cellule sur mobile. Les tableaux complexes non convertibles restent dans une zone défilable et ne reçoivent pas de largeur minimale forcée. Le dialogue conserve tous les noms, types et options des champs ; Annuler ignore la validation HTML, Enregistrer garde les contrôles existants. La navigation conserve les 10 entrées du CDC, et les neuf blocs sont basés sur la fiche commune ; les champs partagés sont représentés une seule fois.

## Tests

- node tests/uxp1.test.js : 173 formulaires, 3 826 contrôles, 9 blocs, 10 entrées, contrastes et sémantique du tableau vérifiés.
- node tests/nav106.test.js, tests/fiche107.test.js, tests/recette.test.js, tests/perfa11y130.test.js, tests/mobilerecettecdc170.test.js : réussis (6 tests ciblés avec UX-P1).
- npm test : 246 suites / 246 réussies, code retour 0, dont une nouvelle suite UX-P1.
- node --check public/app.js et public/ux-p1.js : réussis.
- tools/ux-p1-browser-audit.py : script de recette locale desktop 1440×900, mobile 390×844 et 320×800, navigation, dialogue, contraste CSS calculé depuis le rendu, débordement horizontal et captures. Syntaxe Python vérifiée.

## Limite réelle de l'audit visuel

Le navigateur cloud a ouvert le domaine existant mais redirige vers l'écran « Log in to Vercel » (protection SSO). Le projet Vercel est sur Hobby. Le navigateur local Playwright dispose du module Python mais pas d'un binaire Chromium utilisable : le lanceur système échoue avec « /usr/lib/chromium/chromium: not found ». Aucun contournement de la protection, aucune clé, aucun changement de configuration de sécurité. Les dimensions réelles, captures écran, navigation tactile et contrôle visuel desktop/mobile avant/après restent à mesurer dans un navigateur autorisé, avec la recette fournie. Les chiffres ci-dessus ne sont pas des mesures de rendu réel. Aucun test de production réelle.

## Restants

- Recette visuelle réelle et interactions clavier/tactile dans un navigateur autorisé ; notamment tableaux complexes, grand dialogue, zoom et aucun débordement global.
- Vérification du déploiement de démonstration FREE. Aucun passage en production réelle, NO-GO P0 maintenu.
- COL-01 : retest et évaluation des connecteurs de collecte ; Postman arrêté.
