# ERP-04 — Stock physique et valorisation préparés
31/12/2026 — Pas de mouvement actif, aucune écriture CGNC.

Existant : `public/stockvaluation.js` agrège les valeurs saisies sans valorisation atomique ; `public/stockguard.js`, `public/stockhistory.js` concernent les lots immobiliers. Maintien intégral de ces vues.

Nouveau contrat `api/_lib/physical-stock-contract.js` :
- Article physique, version, unité, suivi non tracé/lot/série ; entrepôts et instantanés autoritatifs par société, contrôle de cohérence des quantités, valeurs, couches et séries uniques sur le périmètre fourni. Aucun stock négatif.
- Entrées, sorties, transferts entre deux entrepôts, inventaires non tracés. Source validée et versionnée, période ouverte, transfert de quantité et coût sans création de valeur. Série unitaire et coût individuel à l'entrée ; lot/série exacts à la sortie.
- Méthode FIFO (date et identifiant déterministes à l'intérieur du magasin, y compris lot choisi), CMP à l'échelle article/magasin, en centimes et quantités entières. Règle de troncature proportionnelle et reliquat à épuisement explicitement approuvée ; aucune méthode/règle par défaut. Les gains inventaire exigent un coût approuvé ; les écarts lot/série restent en revue manuelle.
- Contrats locaux ; pas de verrou, d'unicité durable ni d'assurance de complétude réelle des instantanés. La politique de valorisation ci-dessus est un choix de recette fictive, pas une validation CGNC ou une règle de Yassine. Restent approbation méthodes et comptes, master data/ERP-03, précision fractionnaire, retours, coûts accessoires, clôtures, rapprochement comptable ERP-02, serveur transactionnel et UI, tests de concurrence et preuve Preview.

Tests : `tests/erp04-physical-stock.test.js` couvre FIFO/CMP, conservation du transfert, période, méthode, séparation immobilier, quantités, version source/cible, tenant, coûts et inventaire, lots et séries, aucun effet de bord.
