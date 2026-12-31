# ERP-05C — Locatif, syndic, patrimoine, SAV/HSE
31/12/2026 — Préparations originales sur données fictives/autoritatifs, aucune opération automatique.

Existant : `public/rental.js`, `public/rentindex.js`, `public/savquality.js`, `public/hseactions.js`, `public/conditionreportcdc.js` ; vues et calculs locaux conservés.

`api/_lib/property-services-contract.js` :
- Bail/mandat/patrimoine, parties, dates, versions, politique approuvée ; indexation uniquement sur source et formule explicites approuvées, calcul entier et règle d'arrondi choisie par politique. Loyers mensuels entiers, charges justifiées, paiements affectés, impayés, absence de double période ou surpaiement. Prorata, dépôt, renouvellement, fiscalité et résiliation relèvent des contrats spécialisés restant à valider.
- Syndic : résolution AG et justificatif, dépense bornée, clé de répartition par pool/tantièmes complets selon politique approuvée. Méthode de plus grands restes avec identifiant déterministe en cas d'égalité, somme exacte ; pas de création d'appel ni d'encaissement. Reste budget consommé cumulé, copropriétaires successifs, appels/régularisation et mandat.
- Patrimoine/SAV/HSE : actifs et tickets versionnés, preuve, responsable/échéance, contrat maintenance éventuel, transition humaine séquentielle, revue HSE distinctement attestée avant clôture. Aucun ordre ni envoi automatique ; pas d'affirmation de conformité HSE.

Recette fictive `tests/erp05c-property-services.test.js` : indexation, quittancement local, doublons, impayés, tantièmes/arrondis, résolution, état et responsabilité.
Restant : périmètre pilote de Yassine, règles locales et mandats validés, DB/transactions/GED/BI, intégration et preuve Preview ; aucun module activé.
