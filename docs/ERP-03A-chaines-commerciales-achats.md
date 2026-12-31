# ERP-03A — Contrats de chaîne commerciale et achats
31/12/2026 — Préparé, test local sur données fictives, aucune exécution API, DB, paiement ou comptabilité.

## Existant et écart
- `public/crm.js`, `public/crmtimeline.js`, `public/saleslegal.js` : vues CRM, étapes et immobilier ; pas de preuve transactionnelle des pièces successives.
- `public/procurement.js`, `public/threeway.js`, `public/procurementcommit.js` : lecture par référence et totaux, suivi budget/engagement ; pas de verrou/version ni contrôle cumulatif autoritatif par ligne.
- Conserver ces vues comme aide au contrôle ; le nouveau contrat serveur n'est pas branché dans les écrans.

## Préparation
- Vente générique : devis → commande → livraison → facture → règlement. Achats : commande → réception → facture → règlement. Références/version exactes, date chronologique, société/contrepartie/devise MAD, source par ligne, article/unité/prix, centimes exacts et taxes saisies, allocations cumulées, paiements et références distincts. Trois acteurs distincts au minimum (auteur, approbateur source, contrôleur humain).
- Plusieurs livraisons/réceptions ou factures et règlements partiels admis, écarts restants explicites ; aucun sur-engagement de quantité ni sur-facturation ni double règlement.
- Limites volontaires : un ordre par chaîne, article/unité en quantité entière, facture liée à une seule livraison/réception, prix inchangés, pas de rapprochement fiscal légal, pas de gestion d'avoir, remises, devis multi-commandes, acomptes VEFA, stocks ou engagements budgétaires atomiques. Ne pas utiliser ce contrat comme équivalent d'une validation d'une vente immobilière.
- Le serveur devra lire les versions réelles, les historiques d'approbation et les identités ; le contrat ne fait pas confiance à des documents issus d'un client. Aucun posting ni émission/règlement automatique.

## Recette
`tests/erp03a-trade.test.js` : ventes/achats, partiel, version, statut, isolation, acteurs, date, facture cumulée, mouvement cumulé, règlement cumulé, duplicat, article, taxes et refus d'automatisation.
Restant : transactions et unicités DB (concurrence), UI, master data et autorisations, budget/engagement, taxes approuvées, stock/VEFA spécialisés, tests Preview et preuve durable.
