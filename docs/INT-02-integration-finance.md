# INT-02 — intégration finance (Preview fictive, NO-GO)
## A — Consultation comptable spécialisée
Raccordement UI/API GET de quatre vues : plan comptable, journaux, périodes (lecture de clôture seulement), écritures postées agrégées avec contrôle équilibre/nombre de lignes et centimes textuels exacts. Pagination 50. Pas de repli local. Session Business admin/reviewer uniquement (restriction conservatrice à valider), tenant et précondition identité, contrôle FORCE RLS et refus privilèges de mutation. Migration de droits SELECT par colonnes préparée, non exécutée ; DIAVICIN_FINANCE_READ_PREVIEW_ENABLED séparé, jamais activé ici. Aucune lecture des propositions/identités comptables, aucun droit d'écriture financière ni posting. Tests synthétiques ; exécution SQL PostgreSQL et recette navigateur non prouvées.
Restant : balance par période, lettrage et états de synthèse selon plan/mappings approuvés ; normalisation source, propositions/approbations persistées, audit et écriture transactionnelle après preuve SQL et validation experte ; banque, fiscalité, trésorerie, séquestres. Aucun taux juridique/fiscal inventé.

## B — Balance de travail par période
L'écran États de synthèse présente uniquement une balance de travail des écritures postées pour un code de période existant. Agrégats exacts PostgreSQL en texte, totaux globaux indépendants de la pagination, absence d'écritures distincte de zéro, contrôle équilibre et tenant. Aucun état de synthèse réglementaire, aucun lettrage, aucun calcul fiscal ni mutation. Les mappings CGNC et les règles de présentation restent à valider ; SQL et recette réelle non exécutés.

## C — Préparation du lettrage sur lignes postées
Raccordement de Lettrage à la consultation GET par période exacte, tenant et rôle Business admin/reviewer, FORCE RLS et refus des droits excessifs, pagination 50. Centimes textuels exacts ; distinction contrepassation ; aucun identifiant personnel, aucun rapprochement automatique. Le schéma actuel ne prouve ni le compte auxiliaire tiers ni les allocations : état ND explicite. Restant : référentiel auxiliaire approuvé, propositions manuelles, allocations persistées avec contrôle concurrence, validations et recette réelle. Aucun changement de privilèges SQL ni activation.

Suite locale : 284/284 suites et contrôle KPI réussis. Scan ciblé : 0 signal.
