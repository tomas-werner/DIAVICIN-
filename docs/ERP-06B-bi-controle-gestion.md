# ERP-06B — BI et contrôle de gestion préparés
31/12/2026 — Préparation locale, aucune extraction de données réelles, publication ou export externe.

Existant : `public/bireports.js`, `public/consolidation.js`, `public/financeforecast.js`, `public/finthreestatement.js`, `public/finworkingcapital.js`, vues financières et tableaux existants. Maintien du design et des calculs locaux.

Contrat `api/_lib/bi-report-contract.js` :
- Droits RBAC + habilitation explicite approuvée par société/utilisateur/périmètre/KPI/action/date ; lecture, export et drill-down distingués. Entrée = snapshots validés, source versionnée, dictionnaire et formule exacts, statut ND motivé. Aucun mélange de sociétés, aucune moyenne de ratios ; comparaison même périmètre et même mapping/version uniquement. Export local préparé avec protection des cellules, sans identifiant brut de pièces dans les restitutions.
- Contrôle de gestion : budgets vs réel issu d'un journal attesté posté/rapproché, dimensions projet/centre/compte/nature, périmètres exacts, marges et variations en centimes. Scénario FP&A seulement sur hypothèses explicites avec version du réel et budget ; projection du restant séparée du réalisé, aucune prévision automatique non sourcée.
- Trois états : contrôles de l'équilibre bilan et de la variation trésorerie, résultat et BFR, SPI/CPI depuis valeurs approuvées (dénominateur zéro = ND). Ne produit pas d'états comptables officiels ; le mapping CGNC et les données de journal doivent encore être prouvés.
- Tests `tests/erp06b-bi.test.js` : comparaison non comparable, droits export/drill-down, isolation, snapshots dupliqués/absents, rapprochement sources, scénarios, équilibre et ND.

Restant : 192 mappings KPI exacts et dimensions réelles, alimentation SQL tenant/permissions/versions, intégration constructeur dashboard/10 entrées/9 blocs, historique, drill-down effectif, consolidation multi-société et éliminations validées, contrôles comptables, UAT et Preview. Pas d'API ni de rapport activé.
