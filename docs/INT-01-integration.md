# INT-01 — Intégration UI/API et persistance

## A — Lecture Preview distincte
- Espace de lecture explicite pour les 119 contrats natifs génériques, avec formulaire courant, pagination serveur 50, statut et version. 54 spécialisés et 115 historiques exclus. Les brouillons et KPI de démonstration restent locaux et séparés.
- GET /api/auth/me avant et après lecture; identité Business UUID, permission read, validation de réponse durable, identité de fiche et version, annulation/invalidation lors du changement de formulaire/session. Aucun repli local et aucun transfert automatique. Le serveur reste autorité RBAC/RLS; configuration Preview isolée indispensable.
- Tests synthétiques du client (contrats, refus, erreurs, identité et réponse), vérification de syntaxe; recette navigateur et PostgreSQL non exécutées. FREE uniquement; aucune donnée réelle; P0 toutes ouvertes.

## Restant
B : création/édition et transitions explicites depuis l'espace serveur, contrôle des champs/version/permissions, lot canonique, relecture après écriture; tests synthétiques. C : preuve PostgreSQL réelle isolée et migrations; raccordements spécialisés et historiques après qualification. Aucune suppression physique, aucun import automatique. Tests navigateur et preuves P0 indispensables avant GO.

## B — Création depuis le formulaire serveur
114 créations génériques sans revendication de lot, champs typés du formulaire courant, référence/libellé requis, statut fixé par le serveur. Les 5 demandes de réservation restent en lecture seule jusqu'au sélecteur canonique. POST après contrôle session/permission, précondition d'identité côté API pour les nouvelles requêtes UI, aucune répétition automatique après erreur, relecture après succès. Pas de transfert local. Tests synthétiques ; pas de connexion DB réelle. Restent édition, transitions, sélecteur de lot, recette navigateur et PostgreSQL.

## C — Édition de brouillons serveur
En complément de B, édition explicite des 114 formulaires sans revendication de lot : seuls les brouillons/rejets appartenant au créateur sont proposés, avec permission update, référence immuable et version optimiste. L'API renvoie uniquement un indicateur éditable, sans identifiant de créateur. PATCH garde identité, contrôle de version et refus des réponses incohérentes, relecture après succès, aucune reprise automatique. Les 5 formulaires à lot canonique, les transitions, la recette navigateur et la preuve sur PostgreSQL réel restent ouverts.

## D — Transitions serveur
Les 119 formulaires génériques peuvent afficher les actions calculées par le serveur selon état, rôle et séparation des tâches. Confirmation explicite, motif obligatoire pour retour/rejet/annulation, version et identité préconditionnées, relecture après réussite. Les contraintes transactionnelles (dont revendication de lot) restent vérifiées côté serveur à l'instant de l'action ; l'affichage ne garantit pas la transition. Aucun effacement ni décision automatique. Tests synthétiques et suite locale uniquement.

## E — Sélecteur de lot canonique
Création désormais proposée pour les 119 génériques. Pour les 5 contrats à revendication, choix obligatoire d'un UUID serveur parmi les lots stock validés non revendiqués (pagination 50, filtre strict tenant/formulaire/statut et NOT EXISTS paramétré). Aucun lot local accepté automatiquement. Les contraintes transactionnelles existantes restent autorité à l'écriture ; la liste ne garantit pas la disponibilité future. Les 5 éditions à revendication restent non activées ; aucun test PostgreSQL réel ni recette navigateur.

## F — Édition des réservations
Les 5 contrats génériques à lot canonique sont désormais éditables si le serveur confirme l'appartenance au créateur et l'état modifiable. Référence et champs de lot sont verrouillés dans la fiche ; le client refuse toute valeur divergente, conserve la valeur serveur et ne transmet jamais lotId dans PATCH. Contrôles de version/identité et déclencheur SQL existants inchangés. Couverture UI/API locale des 119 contrats génériques (lecture, création, édition, transitions). Aucun test réel de PostgreSQL, aucune recette signée ; 54 contrats spécialisés à implémenter et 115 historiques à qualifier.
