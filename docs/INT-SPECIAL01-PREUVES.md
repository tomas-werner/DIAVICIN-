# INT-SPECIAL01 — Cinq parcours de propositions spécialisés

Paramètres non secrets (langue, date, délai), établissements fictifs, banque/caisse fictive sans compte bancaire, relance et notification internes liées à une fiche générique autorisée. Formulaire dédié, champs fermés, API distincte, version append-only, lecture/création/édition/soumission/revue par un autre acteur. Concurrence protégée par verrou transactionnel et version attendue, refus inter-tenant/source hors catalogue ; pas de notification envoyée ni de changement de paramètre appliqué. Aucun secret ou donnée RH, aucun traitement bancaire.
Le registre conserve l'auteur et l'acteur de chaque version côté serveur, jamais exposés dans la réponse. Les permissions effectives, référentiels certifiés, exécution métier et audit de la chaîne complète restent à finaliser. Migration additive testée PGlite, non exécutée à distance suite au refus de permission sur la précédente migration ; aucun contournement. Flag Preview désactivé faute de preuve runtime.
27 partiels (dont 5 parcours de propositions), 4 habilitations seules, 23 non raccordés ; 0 preuve métier complète, 13 P0 ouvertes.

Recette Chromium 320/390/1440 px : création Paramètres au clavier via API simulée, purge de session, absence de débordement et zéro violation axe panneau sur trois états.
