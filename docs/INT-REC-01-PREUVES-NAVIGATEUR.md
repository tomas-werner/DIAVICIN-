# INT-REC-01 — Recette locale et revue des 13 P0

01/01/2027 — Données exclusivement fictives. Production NO-GO.

Chromium local : 1440, 390 et 320 px, navigation et ouverture du formulaire,
absence de débordement horizontal, sauvegarde visible, contrastes mesurés
5,589 et 4,634. axe-core WCAG 2/2.1 A/AA : 0 violation dans les six états
échantillonnés (écran principal et dialogue aux trois largeurs), après correction
du nom accessible du filtre de statut et du contraste de navigation.
Les appels API sont simulés en indisponibilité (503). Ceci ne constitue ni un
audit WCAG complet, ni une recette des 288 formulaires ni une validation Preview.
Le script de déploiement exige un opt-in Preview et ne cible plus la production.

## Revue individuelle des portes

| Porte | Preuve acquise / limite avant fermeture |
|---|---|
| auth | Contrôles locaux ; login Preview et matrice d'identités fictives à démontrer. |
| base | 12 migrations distantes ; CRUD via UI et persistance après redémarrage à démontrer. |
| rls | 25 tables FORCE, A/B SQL et sans contexte ; vérifier le rôle et les parcours runtime Preview. |
| sessions | Contrôles locaux ; révocation et limiteur distribués à prouver. |
| mfa | Contrôles locaux ; enrôlement téléphone et récupération à valider. |
| anti_double_vente | Deux transactions distantes, un seul succès ; parcours métier/API canonique à démontrer. |
| audit | Commit, rollback, chaîne et droits SQL ; ancrage indépendant et audit login à prouver. |
| posting | Équilibre, refus déséquilibre, immutabilité SQL ; référentiels CGNC, période et approbation humaine à valider. |
| cloudinary | Connecteur annoncé connecté ; fichier fictif privé signé, quarantaine et validation humaine à prouver. |
| backup | Restauration PITR isolée réussie ; export indépendant chiffré, RPO/RTO et restauration à mesurer. |
| github | Main vérifié ; décision de visibilité/protection par Yassine requise. |
| recette | Chromium local échantillonné ; parcours Preview, autres navigateurs et validation Yassine attendus. |
| free | Cible PostgreSQL FREE ; confirmer conditions de chaque service et usage envisagé. |

Aucune fermeture par simple présence d'une configuration ou succès d'un test
partiel. 13/13 portes restent ouvertes ; ERP-10 après pilote uniquement.
