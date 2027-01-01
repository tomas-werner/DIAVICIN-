# COL-02 — Veille FREE et collecte de métadonnées
01/01/2027 — Reprise sur main ROAD-02 4e2c928c8673, parent ERP-07 96da26123233. Arbre 581 fichiers, copie locale à révision épinglée (SHA de chaque fichier renvoyé et tailles concordantes) ; npm test baseline : 263/263 suites + contrôle générateur KPI. Aucun secret, aucune donnée réelle ni copie de code externe.

## Collecte et décisions
| Source vérifiée | Résultat et décision |
|---|---|
| OpenAlex (connecteur) | Un retest réel : HTTP 429 upstream. Suspendu ; aucun contournement ni nouvelle tentative automatique. |
| Crossref public : https://api.crossref.org/works/10.1145/361598.361623 | GET public HTTP 200, statut ok ; DOI 10.1145/361598.361623, article de Parnas, décembre 1972. Une entrée licence (droits du texte non vérifiés). Documenter les interfaces métier sans migration de stack. |
| https://www.crossref.org/documentation/retrieve-metadata/rest-api/ | Métadonnées publiques, résumés potentiellement protégés ; conserver seulement DOI, titre, année et liens de licence. |
| https://arxiv.org/abs/2309.15217 ; https://arxiv.org/abs/2311.09476 | RAGAS et ARES : publications consultées (résumé et éléments méthodologiques), pertinence des passages, fidélité des réponses, pertinence des réponses : trois axes distincts. Préparer jeu de questions fictives et abstention ; pas de score prétendument mesuré. |
| https://github.com/paperless-ngx/paperless-ngx ; https://github.com/docling-project/docling | Métadonnées GitHub consultées : gestion/index/archivage documentaire (GPL-3.0) et préparation document IA (MIT). Retenir séparation archivage/extraction ; aucune dépendance ni copie. |
| https://genai.owasp.org/llmrisk/llm01-prompt-injection/ | RAG ne supprime pas l'injection ; document non fiable, zéro outil d'écriture dans Muse, revue humaine. |
| https://www.reddit.com/r/ERPNext_Solution/comments/1x2ce9h/is_it_better_to_customize_erpnext_or_use_its/ | Extrait indexé accessible, page directe non accessible. Témoignages de priorité aux standards/extension selon besoins ; signal faible, maintenir ERP-10 après pilote. |

## Adaptateur local
api/_lib/research-collection.js : DOI canonique, métadonnées minimales, cache par DOI, budget local 1–10 requêtes (3 par défaut), une requête concurrente maximum, délai borné, réponse limitée, arrêt sur 401/403/429, pas de relance. Transport injecté, zéro appel au chargement ; aucune API ERP ni tâche automatique. Licence du contenu jamais présumée. Tests avec réponse fictive, pas d'appel provider dans npm test. Le GET public ci-dessus est une vérification séparée de l'adaptateur.
Restant : confirmer gratuité stricte Firecrawl, reprise OpenAlex à quota rétabli, alternative Semantic Scholar sous droits explicites, persistance/cache distribué si nécessaire, recette navigateur et clés Preview pour services requis. Pas de paiement, Postman arrêté.

## Bilan
Tests locaux : 264 suites + contrôle du générateur après ajout de COL-02. Pas de GitHub Actions : aucun workflow présent dans l'arbre vérifié. CI uniquement si utile et autorisée. Prochain ERP-08B GED puis ERP-08C Copilot, sans attendre indisponibilités externes. Production NO-GO.
