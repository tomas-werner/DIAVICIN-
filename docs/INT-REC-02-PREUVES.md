# INT-REC-02 — Recette locale spécialisée

Chromium aux largeurs 320, 390 et 1440 px, API et identité du reviewer entièrement simulées. Exceptions et Scan OCR : lecture déclenchée au clavier, contrôle de l'identité attendue dans la requête, lignes affichées, purge des lignes lors du changement de formulaire puis de la déconnexion, bouton désactivé après déconnexion. Aucun débordement de page sur les dimensions testées ; zéro violation axe WCAG 2/2.1 A/AA sur les deux états de panneau à chaque largeur.
Les réponses API simulées ne démontrent pas le déploiement ni le rôle PostgreSQL réel. Les tests SQL A/B restent distincts. La recette finale sur Preview et autres navigateurs avec validation humaine demeure obligatoire.
Aucune P0 fermée, aucun déploiement production.
