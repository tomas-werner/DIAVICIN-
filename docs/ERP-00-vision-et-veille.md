# ERP-00 — Vision ERP et veille

Document de cadrage complémentaire, 2026-12-31. Ne remplace pas le cahier des charges ni le brainstorm. Conserver les 3 produits, 3 couches, IMM-01 à 15, CORE-01 à 14, 10 entrées, 9 blocs, 115 formulaires, 1645 champs et 192 KPI. Chiffres issus du bilan communiqué, non réaudités ici. Production réelle NO-GO tant que P0 ouvert.

## Références publiques
- https://kasoft.ma/ : référence métier marocaine; 35 modules annoncés dans la communication commerciale, non testés.
- https://erp.vision/ : référence d'intégration ventes, stocks, comptabilité, RH; 11 applications annoncées. Ne pas présumer la conformité marocaine.

## Backlog de vérification
| Lot | P | Exigence / écart à vérifier |
|---|---|---|
| ERP-01 | P0 | Isolation multi-société, droits serveur, audit, validations, référentiels, portes P0 |
| ERP-02 | P0/P1 | CGNC, TVA, clôtures, trésorerie et rapprochements |
| ERP-03 | P1 | Achats et ventes de bout en bout, sans ressaisie |
| ERP-04 | P0/P1 | Stocks multi-entrepôts, inventaires, valorisation et rapprochement comptable |
| ERP-05 | P1 | VEFA, programmes, lots, réservations, contrats, appels de fonds, chantiers |
| ERP-06 | P1 | Budgets, coûts, marges, traçabilité des 192 KPI |
| ERP-07 | P0/P1 | RH et paie marocaine, conformité avant usage réel |
| ERP-08 | P1 | Muse, OCR, agents IA: préparation uniquement, validation humaine, zéro écriture autonome |
| ERP-09 | P0 | Recette, performance, preuves et décision de mise en service |
| ERP-10 | P2/P3 | Extensions flotte, cabinets, industrie, transit selon besoins |

Terminer UX-P1 déjà engagé sans modifications concurrentes. Les écarts ci-dessus sont des hypothèses à vérifier dans le code, pas des absences démontrées.

## Veille FREE
GitHub MCP/API et Firecrawl existants en priorité. Crossref et OpenAlex: adaptateurs de métadonnées; Semantic Scholar en complément après vérification des conditions. Reddit: lecture publique ponctuelle autorisée uniquement; API différée jusqu'à autorisation et gratuité confirmées. Playwright MCP et Chrome DevTools MCP: tests locaux sur environnement isolé. Brave Search: différé faute de gratuité vérifiée. Postman arrêté.

Sources quotas: https://www.firecrawl.dev/pricing (1000 crédits mensuels annoncés); https://help.openalex.org/access/pricing/ (budget gratuit quotidien avec clé); https://help.openalex.org/access/example-costs/ . Vérifier quotas avant activation, aucun dépassement payant.

Collecte séparée des données ERP; registre URL, date, licence, résumé original; respect CGU et robots, aucun contournement, aucun secret ou donnée réelle, aucune copie propriétaire. Arrêt sur refus ou quota. Pas de code externe intégré sans revue de licence et sécurité. Les agents ne valident jamais à la place de l'humain.

## Critères de recette
Chaque lot doit fournir fichiers, tests et résultats, commit, état du déploiement FREE si applicable, bilan effectué/restant. Aucun GO réel sans fermeture documentée des P0 et approbations requises.

## Décisions complémentaires — 2026-12-31
- DIAVIFIN : réutilisation prioritaire des modules, calculs, composants et tests compatibles avant développement neuf. Dépôt source privé : aucun transfert vers le dépôt public sans contrôle de confidentialité et de droits.
- ERP-00B : inventaire DIAVIFIN; ERP-00C : comparaison avec DIAVICIN; ERP-00D : transfert contrôlé et tests. Puis UX-P1, COL-01/02 et ERP-01 à ERP-10.
- OpenAlex : connecté selon Yassine; essai de recherche académique effectué, réponse HTTP 429. Suspendre les appels jusqu'au retour du quota, sans contournement ni paiement.
- NVIDIA AI FREE : fournisseur prioritaire Muse, sous réserve de quotas et droits professionnels vérifiés. Clé uniquement en variable serveur sécurisée; aucun appel payant; fonctionnement ERP indépendant de l'IA. Aucun secret configuré ici.
- Notre touche : immobilier marocain, VEFA, stocks immobiliers, CGNC, contrôle de gestion, 192 KPI explicables, OCR et agents proposant sans validation autonome.
- ERP-00 : cadrage documentaire, audit détaillé et vérification des sources encore à compléter; aucun test applicatif nouveau ni déploiement attesté.
