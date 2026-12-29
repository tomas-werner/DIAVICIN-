# DIAVICIN — Audit structure cahier des charges vs actuel (2026-12-29)
Base : 4 PDF, synthèse docs/SYNTHESE-PDF.md §1-6, hiérarchie V4 > CDC KPI > recherche > historique.
Constat Yassine confirmé : les éléments existaient, pas leur structure conventionnée.

## Écarts trouvés
| # | Structure conventionnée CDC | État avant correction | Gravité |
|---|---|---|---|
| 1 | 3 produits logiques distincts : Business, SaaS Administration (éditeur), Portails externes ; admin SaaS ≠ admin client, pas d'accès auto données tenants | 29 modules à plat, saas/portails mélangés aux modules métier | Haute |
| 2 | 3 couches : socle ERP commun (sans règle immo obligatoire), domaine immobilier, extensions sectorielles activables/versionnées | Aucune couche, tout au même niveau | Haute |
| 3 | Catalogue IMM-01→15 et CORE-01→14 avec IDs stables | Modules sans code IMM/CORE, correspondance seulement en doc | Haute |
| 4 | Navigation cible 10 entrées : Accueil, Référentiels, Gestion commerciale, Achats, Opérations, Immobilier, Finance, Documents et workflows, Analyse, Administration | Menu = liste plate des 29 modules | Haute |
| 5 | Cycle minimal 1re version : programme→bâtiments→lots→prospect→réservation→contrat→échéancier→appel→encaissement→impayés→livraison→clôture | Cycles en doc, non affichés ni rattachés aux modules | Moyenne |
| 6 | Échelle maturité EXISTANT-DOCUMENTÉ→CODE-PRÉSENT→MIGRATION-PRÉPARÉE→TEST-LOCAL→STAGING-VALIDÉ→PRODUCTION-VALIDÉ, décrire ≠ déployer | Badge NO-GO seul, maturité par élément absente de l'écran | Moyenne |
| 7 | Fiche commune 9 blocs tout objet métier (identité, responsabilité, temps, organisation, traçabilité, documents, validation, finance, technique) | 16 champs communs non rattachés aux 9 blocs, complétude non contrôlée | Moyenne |
| 8 | Statuts document financier + transitions autorisées (pas de champ texte libre) | Statuts génériques workflow, pas la chaîne comptable CDC | Moyenne |
| 9 | Fiche spécification écran 13 rubriques obligatoire | Absente par écran | Moyenne |
| 10 | Gabarits liste/fiche, écrans types par module | Liste générique unique | Basse (restant) |
| 11 | Entités conceptuelles 13 domaines, relations structurantes, identifiant stable unique | Relations lecture seule, pas de référentiel entités à l'écran | Basse (restant serveur) |
| 12 | Modèle SQL 162 tables/20 schémas, pilote 19, ORO 15 : trois modèles à ne pas confondre | Schéma initial seul, modèles non distingués à l'écran | Basse (restant Neon) |

## Corrections lots 105-108
Voir docs/LOTS.md lots 105-108 et docs/ETAT-EXHAUSTIF-PAR-MODULE.md.
Aucun module/formulaire supprimé : 29 modules / 173 formulaires / 35 postes +
115 formulaires DIAVIFIN / 1 645 champs préservés, reclassés dans la structure.
## Restant structurel
Gabarits liste/fiche différenciés par module, entités/FK serveur Neon,
modèle physique 162 tables migré/prouvé, RBAC+ABAC serveur, portails/SaaS
réellement séparés (comptes, journaux, interfaces), recette par fiche écran
signée, preuves PR/UAT/SEC/NFR, portes P0 externes, production NO-GO.

## Mise à jour lots 109-112 locaux regroupés (2026-12-29)
Écarts 10-12 et séparation produits traités en référentiels locaux testés (gabarits 10 entrées, entités 13 domaines, 3 modèles SQL, périmètres produits refus par défaut). Non déployés : limite Vercel FREE 100/jour, retry 24 h, aucun paiement. Restant structurel serveur inchangé : FK Neon, modèle 162 migré/prouvé, RBAC+ABAC serveur, comptes/journaux/interfaces produits distincts, recette signée, portes P0, production NO-GO.

## Mise à jour lots 113-116 locaux regroupés (2026-12-29)
Restant structurel traité en local testé : RBAC+ABAC fail-closed, recette par fiche écran (signé = 0), preuves PR/UAT/SEC/NFR + portes, cartographie modèles/source de vérité (migrés prouvés = 0). Non déployés : limite Vercel FREE 100/jour, aucun paiement, déploiement unique 108-116 dès fenêtre ouverte. Restant serveur inchangé : FK/RLS Neon prouvés, modèle 162 migré, enforcement RBAC+ABAC, produits distincts comptes/journaux/interfaces, recette signée, portes P0, production NO-GO.

## Revue lot 125 avant suite (2026-12-29)
Structure conventionnée revérifiée de bout en bout avec catalogue,
formulaires DIAVIFIN et lots 0-124 ; bugs prouvés corrigés et points
126-130 préparés : voir docs/REVUE-AVANT-SUITE-125.md. Local non déployé
(limite Vercel FREE), production NO-GO.

## Audit reprise CDC + brainstorm (avant lots 143-146, 2026-12-29)
Éléments conventionnés déjà repris localement : structure 3 produits/couches, IMM-01→15/CORE-01→14, navigation 10, fiche commune 9 blocs, statuts financiers, fiche écran 13 rubriques, gabarits, entités 13 domaines, 3 modèles SQL distingués, RBAC+ABAC local, KPI 192 validés avec formulaires/formules/justifications.
Éléments brainstormés ici à conserver intégralement : 29 modules/173 formulaires/35 postes, ligne grisée d'exemple, formulaires DIAVIFIN 115/1 645 copiés-adaptés sans données/secret, ORO/atelier/matching/closing/import/budget adaptés, vues métier préparées en validation humaine zéro automatique, KPI suggérés validés par Yassine.
Écarts encore ouverts avant lots 143-146 : matrice unique CDC↔brainstorm avec maturité/preuve/écart ; traçabilité roadmap L0-L8 + backlogs DIAV 19/BI 12 vers lots/preuves ; recette CDC 10 scénarios + 18 UAT KPI + 6 SEC + 12 NFR listée signée=0 ; architecture API/jobs/observabilité/migration/réversibilité/ADR et décisions ouvertes non matérialisées en écran. Restant serveur inchangé : FK/RLS Neon, modèle 162 migré, enforcement RBAC+ABAC, produits distincts, recette signée, portes P0, production NO-GO.

## Mise à jour lots 143-146 locaux regroupés (2026-12-29)
Écarts d'audit traités en local testé : matrice CDC↔brainstorm supprimés=0, roadmap/backlogs traçables fermés prouvés=0, recette CDC 46 contrôles signés=0, architecture/API/jobs/migration/ADR décisions ouvertes explicites. Non déployés : limite Vercel FREE supposée fermée, aucun paiement, déploiement unique 108-146 dès fenêtre ouverte. Restant serveur/P0 inchangé, production NO-GO.

## Mise à jour lots 147-150 locaux regroupés (2026-12-29)
Contrats CDC détaillés sans fermer les écarts serveur : API/OpenAPI 7 groupes endpoints activés=0, jobs/observabilité 6 files workers=0, migration dry-run/réversibilité migrés prouvés=0, dossiers ADR-005→009 toujours ouverts et ADR-001→004 brainstorm/Yassine conservées. Non déployés : limite Vercel FREE supposée fermée, aucun paiement, déploiement unique 108-150 dès fenêtre ouverte. Restant serveur/P0 inchangé, production NO-GO.


## Lots 155-158 (2026-12-29)
Glossaire FR, cycle de vie des données/droits, formation par poste et support/incidents/changements préparés localement, CDC + brainstorm conservés, actifs/signés ici = 0, tests 157/157, version 2.3.0, NON déployés limite Vercel FREE, production NO-GO. Restant : validation métier/CNDP/formation/support réels signés, serveur et portes P0.
