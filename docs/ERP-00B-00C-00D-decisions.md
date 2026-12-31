# ERP-00B / ERP-00C / ERP-00D — Registre public de décisions

2026-12-31. Inventaire préliminaire, non exhaustif. Aucun code, extrait, configuration, donnée ou chemin interne du dépôt privé reproduit ici. Les preuves détaillées restent dans le périmètre autorisé. Le README public DIAVICIN annonce V4.5.0, 29 modules, 173 formulaires, 35 postes et 115 formulaires repris (1645 champs). Ces chiffres ne constituent pas une recette nouvelle.

| Domaine cible | Décision fonctionnelle | Contrôle avant réalisation |
|---|---|---|
| CGNC, fiscalité, trésorerie, financements | Adapter les exigences | Règles marocaines datées, rapprochements, droits |
| Budgets groupe, opérationnel, investissement, analytique, BFR, révisions et projections | Adapter les exigences | Versions, séparation des fonctions, rapprochements |
| FP&A, reporting, analyse financière | Adapter les exigences | Traçabilité des 192 KPI, non-régression |
| Achats, ventes, CRM, RH, paie | Auditer couverture | Ne pas présumer un module complet |
| Stocks classiques et immobiliers, VEFA | Adapter les exigences | Valorisation, disponibilité, contrôle comptable |
| Gouvernance, risques, identité et habilitations | Adapter les exigences | Isolation, audit, portes P0 |
| GED/OCR et Muse | Adapter les exigences | NVIDIA FREE sous réserve de droits et quotas, zéro validation autonome |
| Formulaires existants | Conserver | 115 formulaires, 1645 champs, conventions IMM/CORE |
| Client bureau | Reporter | Pertinence et dépendances |
| Code privé, secrets, données réelles | Exclure du dépôt public | Interdiction de transfert |

## Portes de contrôle ERP-00D
Aucune copie de code privé vers DIAVICIN public. Toute réutilisation future doit respecter confidentialité, droits, licences, dépendances, sécurité et tests; privilégier une implémentation indépendante à partir d'exigences non confidentielles. Une décision fonctionnelle n'autorise pas une publication de code privé.

## État
ERP-00B: recherches ciblées et lecture documentaire effectuées, inventaire exhaustif restant. ERP-00C: comparaison fonctionnelle préliminaire, cartographie fichier par fichier restante. ERP-00D: règles de transfert documentées, aucun transfert effectué. UX-P1: reste à synchroniser avec le lot déjà engagé; contrastes 4.5:1 et 3:1, navigation 10 entrées, formulaires longs, tableaux mobiles. Aucun test applicatif exécuté pour ce document. FREE uniquement, Postman arrêté, production réelle NO-GO tant que P0 ouvert.

## Résultats vérifiés — inventaire et comparaison
Arborescences Git récursives non tronquées : DIAVIFIN privé, 1 900 fichiers à la révision 0feb846cce505af51513d3d770f7dee7a0c8ad32 ; DIAVICIN public, 517 fichiers à la révision 16fca68002212935074f14b97be52fddddee7f95713e16edf975e5a99000118b. Inventaire exhaustif des chemins, pas audit exhaustif du contenu. Dix couples de fichiers lus ; les 14 familles ci-dessous sont cartographiées fonctionnellement, pas toutes auditées en profondeur.

| Famille | Décision | Écart restant à vérifier |
|---|---|---|
| Comptabilité | Adapter | Contrôles serveur, CGNC, rapprochements |
| Budgétisation | Adapter | Consolidation, versions, approbations |
| Commercial | Adapter | CRM, rapprochements et cycle commercial |
| Contrôle de gestion | Adapter | Axes analytiques et 192 KPI |
| Analyse financière | Adapter | Ratios, provenance et couverture |
| FP&A | Adapter | Scénarios et prévisions |
| Gouvernance | Adapter | Circuits et responsabilités |
| Identité | Adapter | Habilitations et isolation |
| Achats | Adapter | Approfondir procurement, marchés, engagements et réception |
| Immobilier | Adapter | VEFA, stocks immobiliers et cycle projet |
| Reporting | Adapter | Restitution et traçabilité |
| Risques | Adapter | Couverture et contrôles |
| Fiscalité | Adapter | Règles marocaines datées |
| Trésorerie | Adapter | Prévisions et persistance |
| RH et paie | Conserver DIAVICIN | Aucun module autonome source identifié par les chemins recherchés ; fonctions intégrées à vérifier |
| CRM | Adapter | Compléments commerciaux à qualifier |
| Client bureau | Reporter | Pertinence et dépendances |
| Code privé, secrets, données réelles | Écarter | Aucun transfert autorisé |

## Droits et confidentialité
Aucun fichier standard LICENSE/COPYING/NOTICE identifié dans les arborescences examinées. Licence de redistribution non établie : toute réutilisation de code source est suspendue. Les décisions Adapter portent uniquement sur les exigences non confidentielles et ne constituent pas une autorisation de copie. Audit des licences des dépendances et des droits restant. Aucun code privé, secret ou donnée réelle transféré.

## Préparation des lots suivants
COL-01 : GitHub opérationnel en lecture ; OpenAlex dernier essai HTTP 429, retest restant ; Firecrawl, Context7 et autres connecteurs à auditer. NVIDIA AI FREE à qualifier et configurer ultérieurement. Postman arrêté.
ERP-01 : composants publics P0 identifiés (authentification, MFA, ABAC, sessions, isolation, audit, persistance, CGNC, stockage documentaire, portes P0). Audit des implémentations et preuves de tests restant. Production réelle NO-GO.

## Bilan et restants exacts
ERP-00B : inventaire des chemins terminé ; qualification exhaustive des fonctions, notamment RH/paie intégrées, restante. ERP-00C : 14 familles cartographiées et 10 couples lus ; comparaison approfondie de toutes les implémentations, dépendances, API et tests restante. ERP-00D : décisions et interdictions documentées ; droits/licences non établis, réutilisation suspendue. COL-01 : retest OpenAlex et audit des connecteurs restants. ERP-01 : audit sécurité et preuves P0 restants. UX-P1 réservé à l'autre conversation, aucune modification ici. Aucun test applicatif exécuté ni nouveau déploiement attesté. FREE uniquement, aucun paiement, Postman arrêté, production NO-GO. Les lots ne sont pas clôturés par cette mise à jour documentaire.
