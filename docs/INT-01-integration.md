# INT-01 — Intégration UI/API et persistance

## A — Lecture Preview distincte
- Espace de lecture explicite pour les 119 contrats natifs génériques, avec formulaire courant, pagination serveur 50, statut et version. 54 spécialisés et 115 historiques exclus. Les brouillons et KPI de démonstration restent locaux et séparés.
- GET /api/auth/me avant et après lecture; identité Business UUID, permission read, validation de réponse durable, identité de fiche et version, annulation/invalidation lors du changement de formulaire/session. Aucun repli local et aucun transfert automatique. Le serveur reste autorité RBAC/RLS; configuration Preview isolée indispensable.
- Tests synthétiques du client (contrats, refus, erreurs, identité et réponse), vérification de syntaxe; recette navigateur et PostgreSQL non exécutées. FREE uniquement; aucune donnée réelle; P0 toutes ouvertes.

## Restant
B : création/édition et transitions explicites depuis l'espace serveur, contrôle des champs/version/permissions, lot canonique, relecture après écriture; tests synthétiques. C : preuve PostgreSQL réelle isolée et migrations; raccordements spécialisés et historiques après qualification. Aucune suppression physique, aucun import automatique. Tests navigateur et preuves P0 indispensables avant GO.

## B — Création depuis le formulaire serveur
114 créations génériques sans revendication de lot, champs typés du formulaire courant, référence/libellé requis, statut fixé par le serveur. Les 5 demandes de réservation restent en lecture seule jusqu'au sélecteur canonique. POST après contrôle session/permission, précondition d'identité côté API pour les nouvelles requêtes UI, aucune répétition automatique après erreur, relecture après succès. Pas de transfert local. Tests synthétiques ; pas de connexion DB réelle. Restent édition, transitions, sélecteur de lot, recette navigateur et PostgreSQL.
