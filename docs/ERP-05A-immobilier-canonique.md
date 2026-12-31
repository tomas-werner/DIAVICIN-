# ERP-05A — Immobilier canonique et transfert de réservation vers VEFA
31/12/2026 — Préparation uniquement. Pas de contrat de vente émis, signé ou validé juridiquement. Pas de migration.

Existant : `public/landstock.js`, `public/lotgrid.js`, `public/stockguard.js` sont des vues ; `api/_lib/record-store.js` et `db/erp01b-preview.sql` préparent une revendication unique par lot UUID et société, et refusent l'annulation d'une vente validée. Créer une VEFA générique pendant une réservation bloque sur la même revendication ; on ne doit pas la libérer pour contourner ce verrou.

Nouveau contrat `api/_lib/real-estate-contract.js` : graphe terrain/titre → programme → bâtiment → niveau → unité ; IDs stables par tenant, code unique dans le parent, type/version parent, fiches UUID distinctes, surface cm² et prix centimes MAD explicites. Proposition de transfert réservation/VEFA validées pour même lot, acquéreur, prix et version ; contrôle de revendication actuelle, politique datée et preuve humaine indépendante. Aucun prix ni acte inventé. Pas de révision de prix/avenant, désistement ou remboursement dans ce contrat.

Script `db/erp05a-immobilier-preview.sql` fermé par défaut : cinq tables hiérarchiques + journal de transfert, FK composites, unicités, colonne version revendication, RLS/FORCE sans grants applicatifs. Non exécuté, syntaxe PostgreSQL à vérifier en Preview. Contrôles de type de fiche/parent, version et normalisation des clés restent à rendre autoritatifs en DB ; aucun statut de disponibilité n'est piloté par la seule lecture d'une fiche.

Recette transactionnelle future (pas de nouvelle route ni procédure activée) :
1. Créer la pièce VEFA par un chemin spécialisé sans insertion d'une seconde revendication et la faire valider par un autre humain, avec dossier/conditions légales approuvés.
2. Dans une transaction tenant : verrou société puis lot canonique, revendication et pièces ; relire versions, appartenances, statuts, politique, preuve et prix ; refuser toute mutation obsolète.
3. UPDATE de la revendication existante si propriétaire réservation et version exacte, vers UUID VEFA avec incrément version ; pas de DELETE/INSERT ni d'instant sans verrou.
4. Mettre à jour unité et réservation, journal append-only et audit chaîné dans la même transaction ; échec → rollback total. Tout chemin générique doit alors être refusé pour ces pièces spécialisées.
5. Tests deux transactions concurrentes, tentative de troisième vente, rollback du journal, tenant B, vérification plus aucun droit de contourner ; restauration.

Restant : migration contrôlée depuis fiches historiques, raccordement de la source canonique aux écrans, DAF/juriste/notaire et modèle VEFA à valider, circuit de conversion et de libération, exécution réelle PostgreSQL, cases P0. Test local `tests/erp05a-real-estate.test.js`.
