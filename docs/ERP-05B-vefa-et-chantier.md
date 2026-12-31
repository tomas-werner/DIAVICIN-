# ERP-05B — Dossier VEFA et chantier préparés
31/12/2026 — Pas de décision juridique, notification, signature, paiement, remboursement, déblocage séquestre, écriture ni réception automatique.

Existant : `public/vefaallocation.js` agrège les montants par dossier, `public/vefarefund.js` simule les restitutions, `public/workscontracts.js` résume marché/avenants, `public/notarialactscdc.js` et `public/worksacceptcdc.js` sont des checklists. Préserver ces vues.

Contrats originaux `api/_lib/vefa-dossier-contract.js` :
- Identités et versions tenant/référence VEFA, acquéreur/lot, pièces avec hash et relecture humaine, politique datée exigeant une liste de pièces approuvée. Ces pièces devront être attestées depuis GED, jamais acceptées sur simple déclaration du navigateur. Aucun document légal ni taux inventé.
- Révision du contrat par avenants séquentiels, somme échéancier = prix, appels rattachés à échéance et pièce versionnées, paiements affectés à un appel, preuves et références uniques, refus de surappel/surencaissement, impayés à échéance.
- Séquestre sur compte distinct : journal ordonné, dépôts concordants, remboursements approuvés et plafonnés au paiement, déblocage seulement avec pièce d'autorisation du montant, solde non négatif, demandes restantes identifiées. Ce modèle est volontairement strict : un paiement par dépôt et appel, remboursement des sommes déjà payées, pas de déblocage fractionné sur une même pièce ni de situation multi-compte.
- Marché chantier initial + avenants séquentiels, situations certifiées et retenues plafonnées aux valeurs approuvées, PV avec signataire distinct, réserves attribuées et levées sur preuve. Aucun taux légal ou politique contractuelle préfixé.
- Tests locaux : dossier, versions, pièces, échéancier, surappel, doublons, surremboursement, rapprochement, isolation, retenues et PV.

Restant : autorisations spécifique acquéreur, consentement et protection des données, validation notaire/expert de la politique réelle (approbations, échéances, modalités de séquestre, désistement/retention, transfert de propriété), raccord DB/GED/banque/posting, acte et livraison signés, SAV et garanties, gestion avancée d'échéances, marché/mesures et retenues libérées, preuve concurrency Preview. Les contrôles locaux ne valent ni avis juridique ni conformité VEFA au Maroc.
