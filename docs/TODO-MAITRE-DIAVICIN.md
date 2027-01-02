# DIAVICIN — To-do list maître réconciliée

> **Suivi courant du 2 janvier 2027** — [Lots, P0 et décisions restantes](TODO-RESTANT-FINALISATION.md) · [Architecture et tests](ARCHITECTURE-REPRISE.md). Le bilan ci-dessous est conservé à sa date de consolidation.

Date de consolidation : 31/12/2026, Africa/Casablanca. Référence main vérifiée avant ce commit : `05b1608b2d949dab836bfd6dcfc9729bf7b0dc6fd60e5bcaf49e931badc33e84`. Ce registre prime pour l'état courant ; les journaux antérieurs restent des preuves historiques, non des to-do actuelles. Ne pas supprimer le brainstorm, les formulaires ou les KPI existants.

**État vérifié au 01/01/2027 :** ROAD-02 `4e2c928c8673` est le HEAD distant avant COL-02, parent ERP-07 `96da26123233`. 581 fichiers publics vérifiés, suite locale 263/263 + contrôle KPI sur ce HEAD puis 264/264 + contrôle KPI avec COL-02. Les lots suivants COL-02 `6d84b06ccae3` et ERP-08 `a3e934c94793` ont été publiés et relus. ERP-09 prépare le plan de recette et corrige la garde P0 ; 266 suites locales et contrôle KPI, voir section 8.8. Les références aux anciens déploiements, à des versions et aux dates antérieures ci-dessous sont historiques et non réattestées. Aucun déploiement Preview effectué ni production autorisée dans cette reprise. Voir [COL-02](COL-02-veille-et-metadonnees.md).

## Périmètre et méthode
- Arborescence Git récursive non tronquée : 531 fichiers (540 entrées en incluant les répertoires). Historique des 15 derniers commits vérifié. 19 documents Markdown sous docs, README, et api/_lib/daily-plan.js relus, 0 issue ouverte retournée par GitHub. Pas de fichier TODO/backlog/roadmap documentaire autonome identifié avant cette consolidation ; roadmap et backlogs sont notamment dans SYNTHESE-PDF.md et public/roadmapcdc.js.
- Sources : [PLAN-QUOTIDIEN-DEMAIN](PLAN-QUOTIDIEN-DEMAIN.md), [TRAVAUX-AVANT-CHAQUE-TACHE](TRAVAUX-AVANT-CHAQUE-TACHE.md), [ERP-00](ERP-00-vision-et-veille.md), [registre ERP-00B/C/D](ERP-00B-00C-00D-decisions.md), [PORTES-P0](PORTES-P0-PREPARATION.md), [ETAT-EXHAUSTIF](ETAT-EXHAUSTIF-PAR-MODULE.md), [LOTS](LOTS.md), [SYNTHESE-PDF](SYNTHESE-PDF.md) §§1–13, [AUDIT-STRUCTURE-CDC](AUDIT-STRUCTURE-CDC.md), [BENCHMARK](BENCHMARK-EXTERNE.md), [REGLE-ET-ETAPES](REGLE-ET-ETAPES.md), [REVUE-125](REVUE-AVANT-SUITE-125.md), [RECETTE](RECETTE.md), [PRODUCTION](PRODUCTION.md), [UX-P1](UX-P1-recette.md), [COL-01](COL-01-connecteurs-free.md), [ERP-01A](ERP-01A-acces.md), [ERP-01B](ERP-01B-persistance.md), [ERP-01C](ERP-01C-portes-P0.md) et README.
- Conversations : reprise d'après les messages accessibles du projet et le bilan détaillé de Yassine ; deux recherches d'historique inter-conversations ont rendu INVALID_ARGUMENT. Aucun fichier source de projet attaché dans cette conversation ; 4 PDF originaux non relus (leur synthèse publique l'a été). Donc exhaustivité **du corpus public accessible**, pas promesse d'avoir récupéré tous les échanges ni d'avoir audité chaque fichier source privé. Toute décision nouvelle sera ajoutée ici sans copier les textes privés.
- Statuts : Effectué = preuve clairement délimitée ; En cours = code/contrat/tests locaux effectués, reste intégré ; Restant = travail non bloqué à exécuter ; Bloqué Yassine = saisie/décision personnelle nécessaire ; Bloqué outil = limite constatée. Les 13 portes P0 sont ouvertes. Aucune clôture de recette réelle ou conformité légale sur tests locaux seuls.
- Invariants : 3 produits (Business/SaaS/Portails), 3 couches, IMM-01..15/CORE-01..14, 10 entrées, 9 blocs, fiche 13 rubriques, 29 modules/173 formulaires/35 postes + 115/1645 existants (droits historiques à auditer), 192 KPI validés fonctionnellement, 21 champs KPI, immobilier marocain/VEFA/CGNC/contrôle de gestion ; zéro donnée réelle, exemple grisé, FREE strict, Muse/IA prépare uniquement, aucune validation/écriture/envoi automatique, Postman arrêté.

## 1. État réconcilié sur main
| Lot | État | Preuves | Restant / blocage |
|---|---|---|---|
| Lots 0–246 | Effectué local, historique | LOTS.md, ETAT-EXHAUSTIF-PAR-MODULE.md ; 245/245 au lot 246 ; déploiement historique 15b33ad1bbea7 | Recette intégrée et preuves serveur ouvertes ; ancien README et plan quotidien ne sont pas baseline actuelle. |
| ERP-00 | Effectué cadrage | 28163fd1e547 ; vision/veille | Comparatif fonctionnel, exigences non confidentielles ; pas de copie propriétaire. |
| ERP-00B/C/D registre + lots 1–3 | En cours | 2ce8c45eab7b, 0f471bef7217, d6d44ec3a2c1, e7cd927c08e2 ; 1 900 chemins DIAVIFIN, 517 chemins DIAVICIN aux anciennes révisions, 14 familles, 66 lignes, 18/18 tests publics ciblés | Couverture 1 900 fichiers en contenu non exhaustive ; qualification RH/paie intégrées, API/tests restant ; droits/licences/provenance historiques à établir. Aucune nouvelle copie. |
| UX-P1 | Effectué code ; bloqué recette | b47bde01959c ; 246/246 ; contrastes calculés 2,69→5,59 et 1,49→4,63 ; nav 10, fiche 9 | Render visuel desktop/mobile non prouvé : local Chromium absent, écran Vercel « Log in to Vercel », cible preview refusée, login / Preview explicite Yassine ; version alias précédente seulement. |
| COL-01 | En cours | 902cd2d8c281 ; 8 fournisseurs qualifiés, Context7 OK, Firecrawl contrôle quota OK, OpenAlex HTTP 429 | OpenAlex suspendre, Firecrawl vérifier absence surcoût, Crossref test public, Semantic Scholar droits commerciaux non acquis, Playwright/DevTools environnement, NVIDIA FREE prototypage uniquement ; pas de clé dans chat. |
| ERP-01A/B/C | Effectué code/contrats ; P0 en cours | 80c9edbf, 261af20b, 05b1608b ; 247→248→249/249 ; 30 fichiers distincts | Identité réelle, révocation/limiteur distribué, DB pg non installé/lock absent, migrations, concurrence SQL, RLS, audit, CGNC et GED non prouvés ; 13/13 P0 ouvertes. |
| ERP-01D | En cours — contrats et harness local prêts | ERP-01D-A/B/C, sections 2 et 7 | Intégration DB/UI, concurrence, droits et recette réels. |
| ERP-02..07 | En cours — contrats locaux | Sections 6–7 ; ERP-07 96da26123233 | Intégration, règles métier et preuves réelles restantes. |
| ROAD-02 / COL-02 | ROAD-02 effectué ; COL-02 préparé et Crossref public vérifié | 4e2c928c8673 ; [COL-02](COL-02-veille-et-metadonnees.md) | OpenAlex 429, services externes et intégration ; ERP-08B suivant. |
| ERP-08B/C | En cours — contrats GED/OCR/Copilot locaux | [ERP-08](ERP-08-ged-copilot-ia.md) | Stockage, scan, OCR, IA et intégration réelle non prouvés. |
| ERP-09A/B/C | En cours — recette et garde P0 préparées | [ERP-09](ERP-09-recette-exploitation-p0.md) | Recette réelle, sauvegarde DB, intégrations, décisions et 13 preuves ouvertes. |
| ERP-10 | Différé après pilote | ERP-09 | Besoin sectoriel confirmé après pilote. |

## 2. File de travail exécutable jusqu'à clôture
L'ordre respecte le plan quotidien du 31/12 et priorise les preuves P0. Les préparations indépendantes avancent en attendant les actions personnelles ; ne jamais contourner une porte ni annoncer un GO. Un commit/main par lot borné, pas de déploiement Production.
| Ordre / ID | Statut | Travaux et preuve de sortie | Dépendance / Yassine |
|---|---|---|---|
| 00 ROAD-01 | Effectué documentaire | Publier ce registre, cohérence 29 modules/19 DIAV/12 BI/9 L/13 P0, journal et relecture main | Couverture conversations limitée ci-dessus |
| 01 ERP-01D-A | Effectué local | Matrice 288 formulaires (173 natifs + 115 catalogués historiques), routes/modes CRUD, refus sensibles, aucun contrat fantôme ni champ inventé ; test ciblé et suite | Pas de code privé nouveau |
| 02 ERP-01D-B | En cours — harness prêt / DB bloquée | Préparer recette reproductible PostgreSQL isolée : driver/lockfile si accessible, vérifications schema/FORCE/role, tests A/B, transaction concurrente et audit/rollback, restauration ; dry run local sans accès réel | Connexion DB/chiffrage pour preuve réelle ; pas de migration sans cible isolée |
| 03 ERP-01D-C | En cours — édition prête, intégration bloquée | Contrats CRUD durables supplémentaires : version, mise à jour, référence stable, relecture serveur, modules spécialisés et intégration UI Preview distincte du brouillon local ; tests négatifs | Ne pas activer module RH/paie/compta/GED tant que droits et modèles dédiés manquent |
| 04 ERP-02A | En cours — contrat et SQL préparés | Finance : référentiels CGNC plan/journaux/tiers/exercice, verrou période, pièce et approval, journal immutable/contrepassation, idempotence & tests ; jamais posting sur OCR seul | Plan/règles et seuils validés par expert/Yassine ; DB intégrée |
| 05 ERP-02B | En cours — contrôles préparés | TVA/IS/IR et obligations datées, rapprochement banque/import/dédoublonnage, lettrage, allocations, trésorerie séquestre et financement, états de synthèse | Règles marocaines confirmées, aucune déclaration/envoi automatique |
| 06 ERP-03A/B | En cours — contrats A/B préparés | Référentiels tiers/articles/tarifs, cycle devis→commande→livraison→facture→avoir→règlement, achats demande→offre→commande→réception→facture→3-way→paiement, contrôle engagement et budget ; tests E2E fictifs | Seuils et rôles validés, DB et posting |
| 07 ERP-04 | En cours — contrat de stock préparé | Stocks physiques multi-entrepôts, transferts, inventaires, quantités, séries, CMP/FIFO approuvé, coûts/valorisation et rapprochement comptable ; séparés du stock immobilier | Méthode de valorisation, période, comptes approuvés |
| 08 ERP-05A | En cours — référentiel/transfert préparés | Foncier/programme/bâtiment/niveau/lot canonique FK, prix/surface/statuts ; réservation/vente transaction atomique, transfert réservation→VEFA, approbation | Référentiel et arbitrages contractuels, test SQL concurrent |
| 09 ERP-05B | En cours — contrats VEFA/travaux préparés | Dossier acquéreur/consentement, contrat versionné/avenant, échéancier, appels/allocations, impayés, séquestre/refund, acte notarié ; chantier/marché/situations/retenues, livraison/PV/SAV | Notaire/expert, signatures, GED, modèle métier |
| 10 ERP-05C | En cours — contrats de base préparés | Baux/loyers/indexation/charges/mandats ; syndic/tantièmes/AG/régularisation ; patrimoine/SAV/HSE/maintenance | Périmètre client pilote et règles locales confirmés |
| 11 ERP-06A | En cours — moteur et contrat des sources préparés | Snapshots KPI alimentés sources validées tenant/période, dictionnaire 192 versionné, formules 21 champs, traçabilité, N/A vs zéro, seuils et alertes non envoyées, tests de rapprochement | Mapper aux vraies FK et seuils approuvés ; stockage durable après DB |
| 12 ERP-06B | En cours — restitutions/contrôles préparés | Constructeur dashboard, filtres, comparaisons, drill-down, dimensions/snapshots/exports droits, budgets multi-axes, FP&A, coûts/marges, SPI/CPI, BFR, trois états et scénarios ; UAT BI | Calculs authentifiés + approbation métier |
| 13 ERP-07 | En cours — confidentialité et revue préparées | RH : dossier/contrat/temps/congés ; paie : base, CNSS/AMO/IR, règles datées période/job, déclarations, journal comptable et confidentialité ; tests fictifs | Valider règles et droits expert, RH/paie DIAVIFIN à qualifier sans copie |
| 14 ERP-08A/COL-02 | En cours — code local et GET Crossref prouvés | Crossref métadonnées/licences (test autorisé), OpenAlex après quota, veille GitHub/Firecrawl public, Context7, Playwright/DevTools local, registre licences ; pas de collecte commerciale Semantic Scholar sans licence | Quota 429, navigateur local, compte Firecrawl FREE ; NVIDIA Developer prototypage uniquement |
| 15 ERP-08B/C | En cours — GED/OCR et Copilot préparés | GED/authenticated/preset signé, vérification octets/hash/MIME, antivirus, quarantaine, OCR multi-pages, validation humaine, registre fichiers/versions, signature et restauration ; Muse/NVIDIA prototype sur documents fictifs | Cloudinary FREE sécurisé, droit fournisseur, clé jamais chat ; preuve réelle indispensable |
| 16 ERP-09A | En cours — plan 288 formulaires / 46 scénarios / 10 PR | Recette par fiche signable (288), matrice 10 + 18 UAT + 6 SEC + 12 NFR, PR-001..010, preuves versionnées/rollback, CI, ASVS, perf/accessibilité, navigateur 1440/390/320 | Preview Vercel ; Yassine signe personnellement |
| 17 ERP-09B | En cours — contrôles manifeste fictif, runbook préparé | Industrialisation : migrations modèles 162/20, pilote 19/ORO 15 distincts, sauvegardes/RPO/RTO, isolation des trois produits, jobs/retries/outbox/idempotence, observabilité, support, SLA, PRA/PCA, formation FR/AR si confirmé, réversibilité et SBOM | Cible DB, ADR, accès sécurisés, usage FREE conforme |
| 18 ERP-09C | En cours local — garde P0 corrigée ; preuves réelles bloquées | Fermer 13 portes par preuves effectives et approbations des responsables, GO/NO-GO explicite, import réel par Yassine uniquement après GO | Toutes portes ouvertes ; interdit de promouvoir Production en cours |
| 19 ERP-10 | Différé P2/P3 après pilote non validé | Flotte, transit, industrie, cabinets comptables, extensions services/BTP/commerce, API partenaires, BIM/GIS si besoin validé | Choix périmètre et licence, validation métier, aucun développement sectoriel non justifié |

Note ordre : lorsque 01–03 sont prêts localement mais la DB bloquée, préparer les contrats de 04–17 sans prétendre les activer ; le plan quotidien exige aussi snapshots et recette signable avant l'intégration finale. Retour prioritaire aux preuves P0 dès disponibilité de la cible. Aucun élément bloqué par données/secret n'autorise l'emploi de données réelles.

## 3. Couverture de tous les 29 modules
La colonne local cite l'état historique, complété par lots 45–246 et ERP-01 ; le reste d'origine est conservé comme exigence de recette (pas forcément absent du code). Tous partagent les P0, persistance, droits, FK, audit, recette et décision humaine ; se reporter à la section 6 pour les compléments des lots ultérieurs.
| Module | Effectué local / preuve ETAT-EXHAUSTIF | Statut | À finir ou à prouver | Bloqué Yassine |
|---|---|---|---|---|
| M01 Direction & pilotage | Local : KPI/BI, alertes, rapport synthèse, audit/conformité (lots 4,15,17,37,41) | En cours | Dictionnaire KPI 192 (21 champs/KPI), consolidation multi-sociétés serveur, drill-down dossiers sources, snapshots datés, validations seuils direction ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M02 Foncier & développement | Local : Formulaires + vue foncier/projets/stock (lot 33) | En cours | Carte/GIS, quotes-parts propriétaires, servitudes, scénarios faisabilité versionnés, circuit décision investissement, conditions suspensives, pièces titres GED ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M03 Projets immobiliers | Local : Formulaires + vue foncier/projets (lot 33), chantier (27) | En cours | Arborescence programme>bâtiment>étage>lot FK, Gantt, budget initial/révisé/engagé/facturé/payé, versions plans, clôture contrôlée ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M04 Stock immobilier | Local : Anti double-vente lecture seule (25), marketing/vitrine (43) | En cours | Verrou transactionnel anti-double-réservation serveur, grille lots par étage, surfaces typées, historique statuts, publication vitrine opt-in ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M05 CRM & commercial | Local : Pipeline CRM conversion/sources/relances (28) | En cours | Dédoublonnage tiers, consentements CNDP, affectation commerciale, activités/timeline, commissions sur encaissé, portail acquéreur réel ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M06 Ventes & VEFA | Local : Échéancier VEFA 100% centimes (22), vue ventes/actes (34) | En cours | Contrat figé versionné, génération document, signature, allocation paiements/séquestre, solde/impayés/trop-perçus serveur, remboursements ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M07 Actes & juridique | Local : Vues ventes/actes (34), juridique/assurances (42) | En cours | Registre contrats échéances, clauses/versions, sinistres, conformité CNDP (registre traitements, droits), signature électronique qualifiée ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M08 Chantier & travaux | Local : Avancement pondéré, réserves, retenues (27) | En cours | Marchés/avenants versionnés, quantités, courbe S, pénalités, photos chantier Cloudinary, réception PV signés ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M09 Achats & fournisseurs | Local : Vue achats/stocks (31), logistique (44) | En cours | Comparatif offres, contrôle budget disponible, rapprochement commande-réception-facture 3-way, engagements, retenues garantie ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M10 Stocks & magasin | Local : Vue achats/stocks (31), logistique/magasin (44) | En cours | Multi-entrepôts/emplacements, lots/séries, valorisation (CMP/FIFO paramétré), seuils réappro, inventaire physique scanné ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M11 Finance & trésorerie | Local : Trésorerie 13 sem. (19), fiscal/banque (32) | En cours | Prévisionnel vs réalisé serveur, séquestres déblocage contrôlé, crédits échéanciers intérêts, limites/seuils paiement, rapprochement auto ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M12 Comptabilité | Local : Aperçu écritures équilibrées HT/TVA/TTC, zéro posting auto (26) | En cours | Posting définitif idempotent, auxiliaires, lettrage auto, clôture/réouverture périodes, états synthèse CGNC, analytique programme ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M13 Fiscalité & taxes | Local : Vue fiscal/banque (32) | En cours | Calculs TVA/IS paramétrés validés expert, télédéclarations/export EDI, retenues, pénalités, calendrier obligations par société ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M14 Banque & rapprochement | Local : Vue fiscal/banque (32) | En cours | Import relevés tracé anti-doublon, appariement proposé scoré, écarts/frais/rejets, validation clôture rapprochement ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M15 Ressources humaines | Local : Vue RH/paie (29) | En cours | Dossier employé documents, organigramme/postes, pointage, workflow congés soldes, évaluations campagnes ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M16 Paie & charges sociales | Local : Vue RH/paie masse salariale saisie (29) | En cours | Moteur paie réglementaire Maroc validé, bulletins PDF, déclarations CNSS/AMO/IR, écritures paie, confidentialité renforcée ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M17 Gestion locative | Local : Vue locatif/syndic (30) | En cours | Mandats, indexation/prorata paramétrés, quittances, relevés propriétaires, régularisation charges, portail locataire ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M18 Syndic & copropriété | Local : Vue locatif/syndic (30) | En cours | Tantièmes/clés répartition versionnées, votes AG/PV, régularisation recalculable, portail copropriétaire ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M19 SAV & maintenance | Local : Vue SAV/qualité (35) | En cours | SLA/escalades, planning intervenants, garanties par lot/équipement, GMAO préventif, enquête satisfaction ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M20 Qualité, sécurité, environnement | Local : Vue SAV/qualité (35), audit/conformité (41) | En cours | Plans actions correctives, registres HSE, permis travail signatures, indicateurs accidents, audits internes planifiés ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M21 Documents & OCR | Local : OCR texte champs/CIN masquée/revue humaine (5), GED vue (36) | En cours | Cloudinary upload signé, OCR image multi-pages moteur, antivirus, versions/empreintes, rétention/archivage, signature ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M22 Analyse & BI | Local : KPI (4), trésorerie (19), direction/BI (37), export CSV global (24) | En cours | Entrepôt analytique, 192 KPI dictionnaire, snapshots fraîcheur, constructeur rapports, alertes KPI cycle complet ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M23 Administration & accès | Local : Auth fail-closed/RBAC (1), MFA TOTP prêt (10), backup SHA-256 local (11), matrice postes (23) | En cours | Admin réel env, ABAC tenant/société/montant, RLS prouvé A/B, sessions révocation, sauvegarde base restaurée, alertes exploitation ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M24 Référentiels | Local : Vue référentiels/admin (38) | En cours | Dédoublonnage tiers, identifiants fiscaux contrôlés, tarifs versionnés, devises/taux datés, nomenclatures ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M25 Workflows & validations | Local : Workflows formulaires séparation tâches (2), kanban (18), vue workflows/portails (39) | En cours | Moteur central seuils/délégations/escalades serveur, notifications e-mail/SMS/WhatsApp, délais SLA ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M26 Portails externes | Local : Vue workflows/portails (39) | En cours | Comptes externes MFA/OTP, cloisonnement dossier, documents/échéances/paiements, consentements révocables, jetons hash ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M27 Administration SaaS | Local : Vue SaaS/supervision (40) | En cours | Provisioning tenant, facturation SaaS, limites/quotas, support accès exceptionnel journalisé, supervision/alertes, séparation admin éditeur/client ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M28 Immobilisations & patrimoine | Local : Vue GED/immobilisations/contrôle (36) | En cours | Plans amortissement fiscaux/comptables, cessions plus/moins-values, inventaire codes-barres, maintenance patrimoine ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |
| M29 Contrôle de gestion | Local : Direction/BI (37), qualité données (20) | En cours | Analytique multi-axes serveur, écarts prix/volume, scénarios versionnés, rentabilité programme complète coûts directs/indirects ; requalifier le niveau local déjà préparé par les lots suivants, puis preuve intégrée. | P0 commun et arbitrages métier selon module |

## 4. Traçabilité CDC : roadmap et 19 DIAV / 12 BI
| Roadmap V4 | État | Lot de fermeture / preuve |
|---|---|---|
| L0 Audit/sécurisation | En cours | ROAD-01, ERP-00D, ERP-01, P0/PR réels |
| L1 Socle immobilier | En cours local | ERP-03/05A, UAT programme-lot-prospect-réservation |
| L2 Vente/VEFA | En cours local | ERP-05B, paiement-allocations et audit |
| L3 Finance | En cours local | ERP-02/04, CGNC approuvé et balance rapprochée |
| L4 Chantier/achats | En cours local | ERP-03/05B, coûts/engagements fiables |
| L5 Livraison/SAV | En cours local | ERP-05B/C, PV et réserve levée |
| L6 Location/syndic | En cours local | ERP-05C, métier pilote |
| L7 SaaS/portails | En cours local | ERP-09B (produits séparés, accès, support) |
| L8 Secteurs | Restant | ERP-10 après pilote |

| ID CDC | État / preuve actuelle | Lot de clôture |
|---|---|---|
| AUD-001 | Effectué inventaire Git public et arborescence source aux révisions indiquées ; non audité contenu entier | ROAD-01 / ERP-00B/C |
| AUD-002 | En cours : 162/19/15 modèles distingués, pas de matrice des deux bases réelles | ERP-01D/09B, saisie DB |
| SEC-001 | En cours : règles, SQL, simulations | ERP-01D-B preuve RLS A/B |
| IMM-001 | En cours : fiche programme locale | ERP-05A |
| IMM-002 | En cours : arbre/projet/lots | ERP-05A FK et unicité |
| IMM-003 | En cours : claim unique et rollback simulé | ERP-01D-B/05A concurrence réelle |
| IMM-004 | En cours : dossier/formulaire acquéreur | ERP-05B droits/documents |
| IMM-005 | En cours : échéancier/versions calcul local | ERP-05B validation/avenant durable |
| IMM-006 | En cours : allocations VEFA locales | ERP-05B paiement idempotent |
| FIN-001 | En cours : plan CGNC équilibré, preuves locales | ERP-02A expert/comptes |
| FIN-002 | En cours : aucun posting réel | ERP-02A journal validé atomique |
| UX-001 | En cours : 246/246 code UX-P1, recette non signée | ERP-09A/Preview Yassine |
| OPS-001 | Restant preuve sauvegarde restaurée | ERP-09B |
| IMM-007 | En cours : travaux/offres/situations locaux | ERP-03/05B |
| IMM-008 | En cours : livraison/réserves locales | ERP-05B |
| IMM-009 | En cours : locatif local | ERP-05C |
| IMM-010 | En cours : syndic local | ERP-05C |
| BI-001 | En cours : dictionnaire 192 et tableaux locaux | ERP-06A/B |
| PLT-001 | En cours : périmètres 3 produits | ERP-09B |

| BI backlog | État | Preuve à compléter |
|---|---|---|
| BI-P0-01 Catalogue/recherche | En cours local | ERP-06A, sources versionnées |
| BI-P0-02 Définition/formule/source/limites | En cours 192 KPI | ERP-06A provenance serveur |
| BI-P0-03 Variantes | En cours local | ERP-06A variantes explicitement nommées |
| BI-P0-04 Détail source | En cours local | ERP-06B drill-down droits |
| BI-P0-05 Partage sans élargir droits | En cours local | ERP-06B SEC |
| BI-P0-06 Qualité/fraîcheur | En cours local | ERP-06A alimentation et N/A |
| BI-P1-01 CRUD dashboards | En cours local | ERP-06B durable |
| BI-P1-02 Widgets/dimensions/filtres/périodes | En cours local | ERP-06B UAT |
| BI-P1-03 Objectif/seuil | En cours local | ERP-06A seuil société approuvé |
| BI-P1-04 Export contextualisé | En cours local | ERP-06B contrôle d'accès |
| BI-P2-01 Snapshot historique validé | En cours local | ERP-06A immutabilité/version |
| BI-P2-02 KPI personnalisé contrôlé | Restant métier/serveur | ERP-06B sécurité des formules |

## 5. P0 : blocages, preuve, action personnelle
| # Porte | État local | Restant probant | Action Yassine |
|---|---|---|---|
| 1 Identité/RBAC/ABAC | En cours, ERP-01A | login, rôle réel, appariement tenant/UUID/adhésion | env Preview identité sécurisée |
| 2 Persistance | En cours, ERP-01B | installation pg + lock, migration, CRUD, restart et UI | choisir Neon OU Supabase FREE dédié fictif ; DATABASE_URL rôle restreint |
| 3 RLS tenant A/B | En cours, SQL préparé | FORCE, droits hérites, tests +/− isolés/sans contexte | base isolée autorisée |
| 4 Sessions | En cours, ERP-01A | révocation individuelle/appareils, idle, rate limit/rejeu distribués | tests comptes fictifs |
| 5 MFA | En cours, TOTP synthétique | enrôlement téléphone + récupération/stockage durable | perso, secret TOTP jamais chat |
| 6 Anti-double vente | En cours, claim/rollback simulés | concurrence deux connexions et FK lot canonique | DB isolée, règles VEFA |
| 7 Audit | En cours, chaîne simulée | append-only et ancrage, journal connexions et accès | choix politique rétention |
| 8 Posting CGNC | En cours, préparation sans écriture | période/plan/journal, approbation humaine/posting/contrepassation réels | expert comptable et règles |
| 9 GED/OCR | En cours, signature désactivée | preset/intent durable, octets, quarantaine, scan, OCR, validation | Cloudinary FREE et clés/preset sécurisés |
| 10 Sauvegarde | Restant | restore isolée base+documents et RPO/RTO | cible restore fictive |
| 11 Dépôt privé | Bloqué Yassine | droits/provenance/licence/visibilité ; aucun code privé ajouté | décider renommer ou rendre privé ; pas de copie avant droits |
| 12 Recette UX | Bloqué Yassine | vraie Preview/desktop/mobile et signature | écran « Log in to Vercel » observé ; connexion personnelle + Preview explicite, pas de promotion |
| 13 Conditions FREE | Bloqué Yassine | conformité commerciale/licences/quota par compte ; Vercel Hobby non commercial, moteur NVIDIA prototypage | décision hébergement compatible FREE/usage réel ; sinon NO-GO même si tests verts |

Noms seuls saisie dans Vercel > Settings > Environment Variables (Preview uniquement, écran à vérifier après connexion) : DATABASE_URL, DIAVICIN_COMPANY_ID, DIAVICIN_ADMIN_USER_ID, DIAVICIN_ADMIN_EMAIL, DIAVICIN_ADMIN_PASSWORD_HASH, DIAVICIN_SESSION_SECRET, DIAVICIN_ADMIN_TOTP_SECRET ; CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET/UPLOAD_PRESET ; NVIDIA_API_KEY uniquement prototype si autorisé. Aucun secret/chat. DIAVICIN_DB_PREVIEW_ENABLED=1 après préconditions et arbitrage, pas Production. Aucune heure de reprise de quota affichée pour 429 ou login.

Décisions ADR-005→009 à arbitrer selon dossiers public/adrdossiers.js ; conserver décisions antérieures : client pilote exact (promotion/locatif/syndic/agence/mixte), marché Maroc/CGNC/FR d'abord, localisation devises/revenus/fiscalité/paie, périmètre portails et SaaS distinct, intégrations, stack/source de vérité/migration, stockage/rétention/CNDP, modèles d'exploitation, licence DIAVICIN et droits DIAVIFIN, règle VEFA et seuils de décision ; aucune supposition sur autorisation ou taux.

Recette sortie : 10 scénarios immobiliers (programme-lot, concurrence réservation, contrat-échéancier, paiements, import banque, CGNC, annulation contrepassée, livraison, isolation A/B, restauration) ; 18 UAT KPI, 6 SEC, 12 NFR, PR-001..010 (version, base principale, recette, ORO, OCR, miroir, sauvegarde, formulaires, sécurité, production). Preuve signée humainement, pas d'auto-GO. Les lots 143–150 ont préparé les registres, signés=0 et endpoint activé=0 à cette date ; ne pas assimiler contrats à couverture réelle.

## 6. Annexe traçabilité des restants historiques
L'extraction ci-dessous préserve les mentions "Restant :" du document public ETAT-EXHAUSTIF-PAR-MODULE.md. Ce sont des exigences historiques, parfois déjà traitées en vue locale dans des lots ultérieurs ; elles ne sont PAS des défauts nouveaux. Le statut réconcilié est la file sections 1–5 ; vérifier chaque item en préparant le lot correspondant et ne clore que sur preuve. Les autres travaux historiques (y compris les lots regroupés sans libellé Restant) demeurent dans TRAVAUX-AVANT-CHAQUE-TACHE et LOTS, indexés par numéro ; aucun effacement.
| Lot historique | Restant consigné (exigence) | Réconciliation |
|---|---|---|
| Lot 92 (2026-12-29, travaux listés avant la tâche) | familles 11-20 (61/895), puis serveur. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 92 (2026-12-29, travaux listés avant la tâche) | familles 16-20 (44/617), puis serveur. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 92 (2026-12-29, travaux listés avant la tâche) | FK et options de listes serveur, droits par rôle sur ces formulaires, CRUD durable Neon/RLS tenant A/B, workflows/posting/portails serveur, portes P0, production NO-GO production_authorized:false. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Mise à jour lots 101-104 (2026-12-29, copier-coller DIAVIFIN adapté) | persistance/commit serveur matching, verrou clôture transactionnel, | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 109-112 locaux regroupés — structure CDC (2026-12-29, non déployés, limite Vercel FREE) | FK/entités serveur Neon, modèle 162 migré/prouvé + mapping/source de vérité, RBAC+ABAC serveur, comptes/journaux/interfaces produits distincts, recette signée par fiche écran, portes P0 (GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile), production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 117-120 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE) | moteur paie réglementaire/PDF/déclarations serveur, mandat/régularisation/portail/paiement propriétaire, convocation/PV signé/portail AG, affectation/notifications/pièces GMAO, structurel serveur FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves, portes P0 (GitHub privé DIAVICIN, Neon/admin/Cloudinary saisie sécurisée, recette mobile), production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 121-124 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE) | GED serveur Cloudinary/legal hold/destruction tracée, entrepôt BI/planification/droits, référentiel tarifs serveur/approbation/FK, enforcement seuils/délégations/journal signé, file suivante portails demandes/SaaS facturation préparée/immobilisations cessions/contrôle de gestion scénarios versionnés, structurel serveur FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves, portes P0 (GitHub privé DIAVICIN, Neon/admin/Cloudinary saisie sécurisée, recette mobile), production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 125 — Revue complète avant suite (2026-12-29, local non déployé) | lots préparés 126 portails demandes, 127 SaaS facturation, 128 immobilisations cessions, 129 scénarios contrôle de gestion, 130 performance/accessibilité ; serveur FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile Yassine ; production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 126-130 locaux regroupés — points préparés au lot 125 (2026-12-29, non déployés, limite Vercel FREE) | comptes externes portails OTP/MFA/cloisonnement prouvé, provisioning/paiement/facturation légale SaaS, plans fiscaux/comptables cessions + posting, analytique multi-axes/versions figées/drill-down, recette clavier/zoom/mobile signée par Yassine ; structurel serveur FK/RLS/162/RBAC-ABAC/produits distincts/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile ; production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 131-134 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE) | consolidation serveur/devises/drill-down, verrou stock/publication/historique append-only serveur, signature/séquestre/paiement/comptabilisation VEFA, plans/PV signés/photos/réception chantier serveur ; structurel FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile ; production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 135-138 locaux regroupés — restants métier (2026-12-29, non déployés, limite Vercel FREE) | contrôle budget/engagements FK/libération retenues serveur, valorisation historisée/inventaire scanné/verrous stocks, séquestre bancaire/signatures/posting, verrou période/états CGNC officiels/archivage ; structurel FK/RLS/162/RBAC-ABAC/produits distincts/recette signée/preuves ; portes P0 GitHub privé, Neon/admin/Cloudinary saisie sécurisée, recette mobile ; production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 143-146 locaux regroupés — reprise CDC + brainstorm conservé (2026-12-29, non déployés, limite Vercel FREE) | preuves serveur FK/RLS Neon tenant A/B, modèle 162 migré/source de vérité, enforcement RBAC+ABAC, produits distincts comptes/journaux/interfaces, recette mobile/écrans signée, décisions ADR ouvertes stack/localisation/client pilote/source de vérité/intégrations, portes P0 GitHub privé + Neon/admin-session/Cloudinary saisie sécurisée + recette mobile, données réelles par Yassine après portes fermées ; production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 147-150 locaux regroupés — contrats CDC détaillés + brainstorm conservé (2026-12-29, non déployés, limite Vercel FREE) | implémentation serveur API/OpenAPI/auth, worker permanent/supervision, décision source de vérité + migration Neon/RLS prouvée, arbitrages ADR Yassine/expert/client pilote, FK/162/RBAC-ABAC/produits distincts/recette signée/preuves, portes P0 GitHub privé + Neon/admin-session/Cloudinary saisie sécurisée + recette mobile ; production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 151-154 locaux regroupés — cycles, règles, exploitation, risques CDC + brainstorm conservé (2026-12-29, non déployés, limite Vercel FREE) | FK/verrous/signatures bout en bout, enforcement Neon/RLS/RBAC-ABAC, GED Cloudinary/antivirus/OCR image, environnements distincts/sauvegarde restaurée/formation signée, arbitrages risques/ADR, portes P0 GitHub privé + Neon/admin-session/Cloudinary saisie sécurisée + recette mobile ; production NO-GO `production_authorized:false`. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 155-158 (2026-12-29) | validation métier/CNDP/formation/support réels signés, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 159-162 (2026-12-29) | registre/paramètres/fichiers serveur, traductions/recette signées, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 163-166 (2026-12-29) | journaux/fournisseurs/GED-signatures serveur, fenêtre FREE, recette signée, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 167-170 (2026-12-29) | enforcement serveur/MFA téléphone, dump+restauration isolée prouvés, API serveur, recette téléphone signée par Yassine, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 171-174 (2026-12-29) | enforcement serveur, Neon/RLS FORCE tenant A/B réel, Cloudinary/OCR/antivirus, mesures KPI Neon/seuils société/UAT, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 175-178 (2026-12-29) | transactions/index Neon, table idempotence, worker/fournisseurs, comptes/journaux/interfaces distincts, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 179-182 (2026-12-29) | enforcement serveur/audit/rollback, fournisseurs/clés sécurisées/livraison prouvée, moteur recherche isolation/pertinence, extraction Neon-GED/CNDP, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 183-186 (2026-12-29) | KMS/rotation, antivirus serveur, compteurs fournisseurs, exercice RPO/RTO réel, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 187-190 (2026-12-29) | SBOM CI/audit réel, mesures NFR isolées, arbitrages ADR signés, client pilote/UAT, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 191-194 (2026-12-29) | recette visuelle/mobile signée, PWA/API serveur, banques/fournisseurs sécurisés, corpus/benchmark OCR, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 195-198 (2026-12-29) | séquences transactionnelles Neon, calendrier tenant serveur, moteur PDF/signatures, GED Cloudinary/horodatage/CNDP, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 199-202 (2026-12-29) | taux historisés/écarts de change, Cloudinary/antivirus/GED, enforcement délégations RBAC+ABAC, posting/verrou période/états officiels, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lots 203-206 (2026-12-29) | banque/signatures/hors bilan, assureur/expertise/GED, notifications/facturation/enforcement, scan terrain/photos/posting, serveur et portes P0. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 207 (2026-12-29) | avis expert/juridique, posting définitif, suivi serveur et pièces GED. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 208 (2026-12-29) | OCR reçus GED, paie/banque, contrôles plafonds société et posting serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 209 (2026-12-29) | PV/photos GED, signatures, garanties bancaires et verrous serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 210 (2026-12-29) | portail entreprises, signatures, notifications consenties et enforcement serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 211 (2026-12-29) | dépôt officiel, observations administration, affichage et conformité serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 212 (2026-12-29) | géomètre agréé, convocation voisins, PV signé et conservation foncière serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 213 (2026-12-29) | rapports signés, levée des réserves, GED et verrous chantier serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 214 (2026-12-29) | mandats signés, portail agences, commissions sur encaissé et notifications consenties serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 215 (2026-12-29) | notaire, acte signé, conservation foncière et posting serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 216 (2026-12-29) | PV signé, clés, garanties/SAV et portail acquéreur serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 217 (2026-12-29) | appels émis, encaissements, relances consenties et comptabilité serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 218 (2026-12-29) | banque, acte de mainlevée, conservation foncière et journal signé serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 219 (2026-12-29) | registre serveur, pièces GED, versions approuvées et file d'exceptions. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 220 (2026-12-29) | enforcement serveur, journal signé, preuves et recette. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 221 (2026-12-29) | posting CGNC, alimentation FK, rapprochement bancaire et snapshots serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 222 (2026-12-29) | drivers FK, snapshots KPI, seuils société, UAT et porte décisionnelle serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 223 (2026-12-29) | contrats bancaires signés, tirages/remboursements serveur, alertes consenties et preuves. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 224 (2026-12-29) | alimentation FK, relances consenties, plans fournisseurs approuvés et snapshots serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 225 (2026-12-29) | sources externes datées, revue experte, UAT et porte décisionnelle serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 226 (2026-12-29) | journal signé serveur, preuves PR/UAT/SEC/NFR, recette et archivage probant. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 227 (2026-12-30) | envois consentis serveur, avocat/huissier, provisions/posting CGNC, journal signé. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 228 (2026-12-30) | organismes de contrôle, rapports signés GED, alertes consenties, preuves serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 229 (2026-12-30) | portail prestataires, pointage terrain, factures/posting, signatures serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 230 (2026-12-30) | actes signés, conservation foncière, encaissements/posting, portail acquéreur serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 231 (2026-12-30) | agenda serveur, notifications consenties, portail prospect et journal signé. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 232 (2026-12-30) | signatures, GED/OCR, dépôt de garantie et posting. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 233 (2026-12-30) | assureur/courtier, attestations signées GED, sinistres et alertes consenties. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 234 (2026-12-30) | contrôle d’accès physique, journal d’accès, portail résident et révocation. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 235 (2026-12-30) | enforcement sur toutes les routes serveur, comptes produits distincts et journal signé. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 236 (2026-12-30) | DATABASE_URL en saisie sécurisée, migrations et preuve tenant A/B réelles, restauration RPO/RTO. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 237 (2026-12-30) | admin/session en saisie sécurisée, login réel, enrôlement MFA téléphone et révocation prouvée. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 238 (2026-12-30) | clés Cloudinary en saisie sécurisée, upload signé prouvé, OCR multi-pages validation humaine, antivirus/CNDP. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 239 (2026-12-30) | comptes produits distincts, journal signé, preuves routes réelles. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 240 (2026-12-30) | Neon, migration 162/source de vérité, FK/RLS tenant A/B prouvées. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 241 (2026-12-30) | plan comptable société, verrou période, posting définitif et journal signé serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 242 (2026-12-30) | alimentation FK Neon, seuils société validés, snapshots/alertes serveur et UAT KPI. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 243 (2026-12-30) | persistance Neon, journal signé et archivage probant. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 244 (2026-12-30) | comptes réels, interfaces séparées et journaux serveur. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 245 (2026-12-30) | exécution quotidienne, saisies sécurisées et recette signée. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |
| Lot 246 (2026-12-30) | saisies sécurisées par Yassine, preuves serveur, recette/ADR. Serveur et portes P0 externes. | À rattacher aux lots ci-dessus ; preuve locale historique ≠ clôture serveur. |

## 7. Règle de mise à jour continue
Avant chaque lot : ajouter plan dans TRAVAUX-AVANT-CHAQUE-TACHE.md (ou journal de lot lié), vérifier main et pause explicite ; après : tests ciblés + suite pertinente/complète, scan secrets des changements (aucune valeur publiée), journal preuves, un commit/main, relecture/compare, mise à jour du présent registre. Déploiement Preview FREE regroupé seulement si autorisé, jamais Production sans P0 fermé et décision formelle. Reprendre automatiquement les tâches non bloquées, rapporter précisément les limites et action personnelle nécessaire.


## ERP-01D-A — Contrats formulaires (31/12/2026)
Plan : inventorier les 288 écrans publics, séparer modes et droits, contrôler champs côté serveur. Effectué : 173 natifs / 3 826 contrôles, 119 contrats génériques Preview préparés, 54 spécialisés refusés, 5 formulaires avec claim lot, 115 brouillons historiques / 1 645 champs sans API. Générateur et matrice [ERP-01D-A-contrats-formulaires.md](ERP-01D-A-contrats-formulaires.md), identifiants historiques non réexportés ; refus champs hors contrat, type/date invalide et listes non cataloguées ; tests ciblés 2/2, suite 250/250. Restant : pilote/migration/recette DB, CRUD spécialisés et édition, intégration UI, preuves réelles, droits historiques. NO-GO, pas de déploiement.


## ERP-01D-B — Recette PostgreSQL Preview (31/12/2026)
Effectué : vérification renforcée des droits effectifs (rôle direct/hérité, RLS effective, privilèges excessifs), harness 12 preuves, garde base jetable et dry-run sans connexion, tests simulés 2/2, suite 251/251. [Plan de preuve](ERP-01D-B-preuve-preview.md). Installation pg offline ENOTCACHED sortie 1 ; aucun lock, serveur ni connexion. Restant : environnement autorisé avec registre, cible DB fictive Yassine, exécution 12 preuves réelles, restore RPO/RTO, aucun déploiement. ERP-01D-A preuve commit cd2faaca9f97.


## ERP-01D-C — Édition brouillons Preview (31/12/2026)
Effectué : PATCH /api/records, relecture verrouillée, version optimiste, seul créateur Brouillon/Rejeté, référence/lot immuables, audit record.update transactionnel, migration trigger préparée ; 119 contrats update préparés, aucun durable prouvé, 54 spécialisés et 115 historiques hors API. Ciblés 3/3, suite 252/252. [Rapport](ERP-01D-C-edition-preview.md). Restant DB/migration/HTTP UI et spécialisée, preuve réelle, seuils et droits métier. ERP-01D-B commit a7f83353070d. Prochain : ERP-02A finance CGNC, période et journal contrôlé, puis ERP-02B. NO-GO.


## ERP-02A — Journal CGNC préparé (31/12/2026)
Effectué : contrats proposition/empreinte, relecture source version/période ouverte/journal/comptes/centimes, validation humaine distincte et second approbateur si politique confirmée, contrepassation ; SQL 6 tables spécialisées FORCE RLS, unicité source/contrepassation, verrou période, équilibre différé et immutabilité. Aucun droit au runtime, aucune route/écriture réelle. Ciblé 1/1, suite 253/253. [Rapport](ERP-02A-journal-cgnc.md). ERP-01D-C commit 43f527dfb78c. Restant : plan comptable/seuils expert, DB/migrations, journal numéroté et posting transactionnel humain prouvé, audit et états. Prochain ERP-02B banque/fiscal/trésorerie. NO-GO.

### ERP-02B — banque, fiscalité et trésorerie
Contrats locaux originaux : import bancaire normalisé avec contrôle des soldes et doublons, rapprochement directionnel et allocations partielles, dossier fiscal avec règles datées approuvées, prévision 13 semaines avec distinction prévision/réalisé et résiduel. Aucune déclaration, écriture ni paiement automatique. Preuve : `tests/erp02b-finance.test.js`, suite 254/254. Sans connexion ni données réelles ; intégration transactionnelle, validation métier et preuve Preview restent ouvertes. Voir `docs/ERP-02B-banque-fiscalite-tresorerie.md`.

### ERP-03A — chaînes commerciales et achats
Contrat serveur local : devis/commande/livraison/facture/règlement et commande/réception/facture/règlement, source/version, tenant/tiers/devise, validation indépendante, allocations par ligne et paiements partiels. Aucun acte automatique. Preuve : `tests/erp03a-trade.test.js`, suite 255/255. Reste intégration, concurrence, référentiels, budget, avoirs, taxes et VEFA dédiés. Voir `docs/ERP-03A-chaines-commerciales-achats.md`.

### ERP-03B — référentiels, offres et engagement
Contrat local maître tiers/articles/tarifs approuvés et versionnés, demande/offres comparables/choix humain, politique datée, budget analytique disponible et engagements/consommation/libération. Preuve : `tests/erp03b-procurement.test.js`, suite 256/256. Reste intégration A/B, DB et verrou atomique, seuils et droits métier à confirmer, avoirs/VEFA spécialisés. Voir `docs/ERP-03B-referentiels-engagement.md`.

### ERP-04 — stocks physiques
Contrat local multi-entrepôts distinct des lots immobiliers : FIFO/CMP explicite, couches, lots/séries, transfert conservatif, entrées/sorties/inventaire, contrôle des versions et de la période. Preuve : `tests/erp04-physical-stock.test.js`, suite 257/257. Reste politique de valorisation approuvée, comptes CGNC, concurrence DB, retours/coûts accessoires/précision fractionnaire et UI. Voir `docs/ERP-04-stock-physique.md`.

### ERP-05A — référentiel immobilier
Contrat local terrain/programme/bâtiment/niveau/unité, identités et versions tenant, proposition de transfert atomique revendication réservation → VEFA sans libération. SQL fermé par défaut préparé (6 tables et version revendication), non exécuté. Preuve : `tests/erp05a-real-estate.test.js`, suite 258/258. Restent validation métier/notaire, migration, route spécialisée transactionnelle, audit, concurrence Preview. Voir `docs/ERP-05A-immobilier-canonique.md`.

### ERP-05B — VEFA/séquestre et chantier
Contrats locaux : dossier/pièces, avenants, échéancier, appels/paiements, séquestre et remboursements rapprochés, marché/situations/retenues/PV/réserves. Aucun acte, taux ou écriture automatique. Preuve : `tests/erp05b-vefa.test.js`, suite 259/259. Restent règles approuvées notaire/expert, GED/DB/banque/posting, acte/livraison/SAV, concurrence et Preview. Voir `docs/ERP-05B-vefa-et-chantier.md`.

### ERP-05C — locatif, syndic et patrimoine
Contrats locaux : bail/mandat, indexation explicitement approuvée, périodes/loyers/charges/paiements, résolution AG et répartition exacte, tickets patrimoine/SAV/HSE avec preuves. Preuve : `tests/erp05c-property-services.test.js`, suite 260/260. Restent périmètre pilote, règles locales, prorata/régularisation/mandats, intégration et preuve Preview. Voir `docs/ERP-05C-locatif-syndic-patrimoine.md`.

### ERP-06A — 192 KPI et snapshots
Contrat synchronisé sur dictionnaire public validé 192/15/21, sources/formulaires approuvés par variable, versions/tenant/période/périmètre, ND ≠ zéro, fraîcheur et seuils, aucune alerte automatique. Correction UI soustraction avec b=0 et substitution justifiée. Preuve : `tests/erp06a-kpi.test.js`, contrôle anti-dérive et suite 261/261. Restent mappings métier exacts des 192, extraction SQL/DB, historique, drill-down, preuve Preview. Voir `docs/ERP-06A-kpi-sources-snapshots.md`.

### ERP-06B — BI et contrôle de gestion
Contrat local restitution snapshots par périmètre, habilitations lecture/export/drill-down, comparaison même mapping, budget/réel/scénarios FP&A, marges et contrôles trois états/BFR/SPI/CPI. Preuve : `tests/erp06b-bi.test.js`, suite 262/262. Restent mappings et données autoritatives, intégration UI, consolidation/eliminations, SQL, recette UAT. Voir `docs/ERP-06B-bi-controle-gestion.md`.

### ERP-07 — RH/paie DIAVICIN
Audit des vues et refus route générique ; contrat habilitations spécialisées par salarié, sans override admin, rapprochement des composants paie approuvés et congés/calendrier validés. Preuve : `tests/erp07-hr.test.js`, suite 263/263. Restent rôles RH/DAF, règles CNSS/AMO/IR expertes, confidentialité durable, DB et Preview. Voir `docs/ERP-07-rh-paie-confidentialite.md`.


## 8. Plan directeur consolidé — 01/01/2027
Cette section complète et ne remplace pas les sections historiques. Dernière référence connue ERP-07, 96da26123233, version 4.5.0, 263/263 contrôles rapportés (non réexécutés pour cette mise à jour documentaire). Corpus : registre maître, package.json, référentiel projet v2 du 31/12/2026 et échanges DIAVICIN accessibles. Historique intégral des conversations non garanti.

### 8.1 Décisions et principes
- Usage interne non commercial, FREE strict, pas de nouvelle dépense ni abonnement. Prioriser utilité, exactitude métier, ergonomie et intégration plutôt que certification commerciale. Respecter les licences applicables et conserver protections minimales des données, sauvegardes, droits et intégrité. Aucun GO réel implicite.
- Conserver brainstorm, 3 produits, 3 couches, 10 entrées, 9 blocs, fiche 13 rubriques, IMM-01..15/CORE-01..14, 29 modules, 173 formulaires natifs + 115 historiques, 35 postes, 192 KPI à 21 champs. Ne pas supprimer les fonctions historiques sans justification.
- Autonomie sur décisions réversibles ; une seule question bloquante à la fois. Ne pas inventer taux marocains CGNC/TVA/IS/IR/CNSS/AMO ni règles VEFA. Muse prépare, humain valide ; aucune écriture, paie, paiement ou déclaration automatique.
- Connecteurs ciblés pour limiter le contexte : GitHub (diffs, fichiers, issues), Context7 (docs), OpenAlex/Crossref (DOI), Firecrawl (si gratuité confirmée), Vercel/Supabase/Sentry si accessibles et pertinents. Pas de secret dans chat. Postman arrêté.

### 8.2 Architecture recommandée (cible progressive, pas état réalisé)
Stack observée : JavaScript ESM, Node, public/, api/, tests/, tools/, docs/, pg ^8.16.0. Préserver ce socle ; pas de migration Next.js/TypeScript ni microservices sans bénéfice mesuré. Monolithe modulaire, trois espaces Business ERP / Administration SaaS / Portails externes, contrats métier partagés, une source de vérité PostgreSQL (Neon envisagé), identité Supabase ou existante à confirmer, Cloudinary pour documents privés, Vercel FREE pour Preview. Ne pas dupliquer les bases métier. Les rôles réels des fournisseurs doivent être vérifiés.
Structure cible indicative, à introduire par extraction progressive :
```
public/                 # interfaces, navigation, composants, design tokens
  business/             # ERP interne (cible)
  administration/       # administration (cible)
  portals/              # espaces externes (cible)
  shared/               # UI et composants communs (cible)
api/                    # routes HTTP et composition serveur
  _lib/                 # conserver les contrats existants
  modules/              # cible : immobilier, finance, achats, stock, RH, BI, GED
  integrations/         # cible : DB, identité, stockage, recherche, IA
database/               # cible : migrations versionnées, fixtures fictives
tests/                  # unitaires, contrats, intégration, concurrence, E2E
tools/                  # générateurs et harness de preuve
docs/                   # registre maître, ADR, recettes, sources et journal
```
Flux : UI → API → cas d'utilisation → règles métier → transactions PostgreSQL ; adaptateurs externes derrière contrats. Chaque table a un propriétaire métier ; FK, versions, idempotence, centimes exacts, audit et contraintes transactionnelles. Reporting transversal en lecture, snapshots datés ; aucune mutation par le moteur BI. Jobs/outbox avec reprise bornée si besoin réel. Module registry et flags distincts des permissions. IA optionnelle avec fournisseurs configurables, limites de coût, validation de sortie, citations et abstention ; RAG seulement après GED et contrôle d'accès. Pas de déplacement massif de fichiers.

### 8.3 Recherche et benchmark par lot
Candidats à examiner, non homologués ni installés : Odoo (https://github.com/odoo/odoo), ERPNext (https://github.com/frappe/erpnext), Dolibarr (https://github.com/Dolibarr/dolibarr), Frappe HR (https://github.com/frappe/hrms), OpenProject (https://github.com/opf/openproject), Metabase (https://github.com/metabase/metabase), Superset (https://github.com/apache/superset), Paperless-ngx (https://github.com/paperless-ngx/paperless-ngx), Docling (https://github.com/docling-project/docling), TanStack Table, Playwright, AI SDK, LiteLLM, Langfuse, Promptfoo. Examiner code pertinent, issues, PR, tests, versions, coût et compatibilité ; ne pas copier aveuglément.
Reddit : r/ERP, r/Odoo, r/ExperiencedDevs, r/webdev, r/PostgreSQL, r/Supabase, r/Accounting, r/Construction, r/PropertyManagement, r/LocalLLaMA, r/selfhosted. Extraire problèmes, solutions, limites et contre-exemples ; distinguer témoignages et preuves. Couvrir les fils pertinents, pas promettre une exhaustivité mondiale.
Science : Parnas DOI 10.1145/361598.361623 ; revue monolithe modulaire DOI 10.3390/fi17110496 ; RAG arXiv:2405.07437 (prépublication à qualifier). Rechercher revues et études originales EVM/SPI/CPI, coûts/délais chantier, trésorerie 13 semaines, BFR, rentabilité immobilière, stocks, prévision, aide multicritère, UX ERP et OCR. Pour chaque méthode : DOI, type de publication, formule, unités, hypothèses, limites, exemple fictif et test. Ne pas présenter ces références initiales comme nouvelles lectures.
Sites : docs PostgreSQL, Neon, Supabase, Cloudinary, Vercel, Crossref, OpenAlex ; sources marocaines officielles DGI, CNSS, ANCFCC, textes VEFA et CGNC à vérifier selon date et juridiction. Chaque recherche doit produire une décision et un test ou un motif de rejet, avec URL/date et niveau de preuve.

### 8.4 To-do exécutable et feuille de route
Les détails par module et historique restent dans les sections 1–7. Ordre ajusté pour réduire l'écart entre contrats et usage réel ; travaux indépendants en parallèle logique lorsque DB/Preview bloqués.
- [x] ROAD-02 : consolider directives, architecture et roadmap dans ce registre (documentation uniquement).
- [ ] COL-02 / ERP-08A (partiel : Crossref HTTP 200 et adaptateur testés, OpenAlex suspendu) : tester Crossref public, reprise OpenAlex après quota, alternatives bibliographiques autorisées, cache/dédoublonnage DOI, retry borné et registre des sources ; aucune facturation.
- [ ] ERP-08B/C / M21 (contrats et tests locaux prêts) : GED versionnée, empreinte, MIME, OCR multi-pages, revue humaine, classement, recherche, restauration ; intégration Cloudinary sur fixtures.
- [ ] INT-01 / ERP-01D : DB isolée, driver/lockfile, migrations, 12 preuves réelles, droits, concurrence et restauration ; connecter les 119 contrats génériques préparés, spécialiser les 54 autres et qualifier les 115 historiques. Pas de données réelles.
- [ ] INT-02 / ERP-02 / M11–14 : journal CGNC, contrepassation, clôture, fiscalité datée, banque/lettrage, trésorerie et séquestres ; rapprochements exacts et validation expert.
- [ ] INT-03 / ERP-03–04 / M09–10, M24 : tiers/articles/tarifs, ventes/achats, 3-way match, budget/engagement, stock physique FIFO/CMP approuvé, inventaire et concurrence.
- [ ] INT-04 / ERP-05 / M02–08, M17–20, M28 : foncier, faisabilité, programme/bâtiment/étage/lot, anti-double vente, CRM, VEFA/actes, chantier/Gantt/courbe S, marchés/retenues, livraison/SAV, baux/syndic/patrimoine/HSE ; parcours intégrés et pièces GED.
- [ ] INT-05 / ERP-06 / M01, M22, M29 : mapper les 192 KPI aux sources, snapshots, ND distinct de zéro, drill-down, budgets/scénarios, marges, EVM, BFR et trois états ; réconciliation et UAT.
- [ ] INT-06 / ERP-07 / M15–16 : dossiers, congés, temps, paie, règles CNSS/AMO/IR datées approuvées, confidentialité et rapprochement comptable.
- [ ] INT-07 / M23, M25–27 : administration, rôles, workflows, portails et séparation des trois produits ; usage interne, facturation SaaS non prioritaire.
- [ ] UX-02 : vérifier UX-P1 sur 1440/390/320, contrastes, clavier, dialogues longs, tableaux mobiles, états vide/erreur/chargement, filtres, recherche et navigation. Réduire doubles saisies ; ne pas changer les règles métier pour le design.
- [ ] ERP-09A (plan local vérifié, aucune signature) : recette signable 288 formulaires, 10+18 UAT+6 SEC+12 NFR, PR-001..010, tests des parcours transversaux, preuve Preview FREE et lien testable.
- [ ] ERP-09B (contrôle manifeste fictif, exploitation non prouvée) : migrations et mappings 162/20, pilote 19/ORO 15 distincts, sauvegardes/restauration, jobs, observabilité, performance, documentation et formation selon besoins.
- [ ] ERP-09C (garde locale corrigée, toutes portes ouvertes) : clôture des 13 P0 sur preuves réelles et décisions humaines ; GO/NO-GO explicite avant données réelles.
- [ ] ERP-10 : extensions sectorielles uniquement après pilote et besoin confirmé ; IA avancée, BIM/GIS et automatisations facultatives après socle.
Jalons : A collecte/GED ; B persistance et premier parcours immobilier complet ; C finance/achats/stock ; D immobilier/services/RH ; E BI et UX ; F recette et pilote. Pas de dates inventées : chaque jalon dépend de preuves et des accès disponibles.

### 8.5 Critères de sortie et suivi
Avant chaque lot : vérifier main, fichiers concernés, plan et sources ; après : fichiers modifiés, tests réellement exécutés et résultats, commit SHA, push main vérifié, Preview FREE et URL si disponible, reste et blocage. Mettre à jour ce registre sans supprimer l'historique. Ne pas confondre contrat local, intégration, recette et production. Bloqueurs connus : accès Preview Vercel personnel, DB isolée et secrets saisis hors chat, règles métier expertes, OpenAlex 429, navigateur de recette. Les 263/263 sont historiques ; ROAD-02 ne prétend pas avoir exécuté les tests ni déployé. 

### 8.6 Reprise 01/01/2027 — COL-02
Main ROAD-02 4e2c928c8673, parent ERP-07 96da26123233 confirmés ; 581 fichiers vérifiés, 263/263 suites baseline + contrôle KPI réussis. COL-02 : 264/264 suites + contrôle KPI, source et limites dans [COL-02](COL-02-veille-et-metadonnees.md). GitHub Actions uniquement si nécessaire, tests locaux prioritaires, commits bornés, pas de répétition des bilans. Production NO-GO ; aucune porte fermée.

### 8.7 ERP-08B/C
COL-02 publié sur main 6d84b06ccae3. GED/OCR et Copilot préparés sous contrats de revue synthétiques ; 265/265 suites + contrôle KPI. Aucun upload, OCR ou appel IA réel, aucune route ajoutée ; voir [ERP-08](ERP-08-ged-copilot-ia.md). Prochain ERP-09, maintien 13 P0 ouvertes.

### 8.8 ERP-09A/B/C — état courant
ERP-08 publié sur main a3e934c94793. Plan de recette : 288 formulaires, 2 304 contrôles écran, 46 scénarios, 10 PR, 0 signé. Correction affichage 13 P0 et refus auto-GO même liste vide ; preuve de sauvegarde fictive et dry-run DB ; 266/266 suites + contrôle KPI. Chromium binaire absent ; lockfile pg généré et npm ci/import réussis, aucune connexion PostgreSQL ni Preview. Voir [ERP-09](ERP-09-recette-exploitation-p0.md). ERP-10 différé après pilote, aucun code sectoriel démarré. Prochaine priorité INT-01 (intégration DB/UI) et preuves externes dès accès sécurisé. Production NO-GO.

### 8.9 OCR-01 — scan et préremplissage métier
Demande Yassine : extraction dès fichier choisi et données associées aux champs dédiés. Lecture locale JPG/PNG/WebP/PDF/TXT (Tesseract/PDF.js), choix cible, alias typés, absence de transfert si références multiples, fiche en Brouillon, aucun enregistrement automatique. Moteurs testés sur image/PDF scanné fictifs, build local et 267/267 suites + contrôle KPI. Restent Preview/navigateur, documents complexes/AR, GED serveur et validation. Voir [OCR-01](OCR-01-scan-pre-remplissage.md). Production NO-GO ; aucune porte fermée.

### 8.10 INT-01A — lecture UI/API
Main OCR-01 7f2c0d5e08bc confirmé ; Preview READY et HTTP 200 observés (pas de recette navigateur signée). Lecture explicite des 119 contrats génériques via API Preview, séparation des brouillons locaux, 54 spécialisés et 115 historiques exclus. 268/268 suites locales et contrôle KPI réussis. Voir [INT-01](INT-01-integration.md). Restent écritures UI, migrations et preuves PostgreSQL réelles, recette navigateur ; production NO-GO, 13 P0 ouvertes.

### 8.11 INT-01B — création de brouillons serveur
INT-01A 6f1b8fc3bb78 confirmé. UI de création explicite pour 114 formulaires génériques, contrôle d'identité au serveur, aucun repli ni retry automatique. 269/269 suites locales et contrôle KPI réussis, tests ciblés rejoués après garde identité. Les 5 formulaires avec réservation canonique restent en lecture ; 54 spécialisés et 115 historiques non raccordés. Restent édition, transitions, lot canonique et preuves PostgreSQL/recette ; production NO-GO.

### 8.12 INT-01C — édition de brouillons serveur
INT-01B a46b890d6cc8 confirmé. Édition PATCH des 114 formulaires sans revendication canonique, indicateur serveur d'éditabilité sans exposition du créateur, référence et version contrôlées. 270/270 suites locales et contrôle KPI réussis. Restent transitions, sélection lot canonique et preuves PostgreSQL/recette, production NO-GO.

### 8.13 INT-01D — transitions UI/API
INT-01C 6629e5a24155 confirmé. Actions serveur proposées sur 119 formulaires, confirmation/motif et version optimiste ; séparation des tâches et contraintes serveur maintenues. 271/271 suites locales et contrôle KPI réussis. Restent sélecteur canonique pour les 5 créations/éditions, PostgreSQL isolé, recette et P0. Production NO-GO.

### 8.14 INT-01E — lot canonique
INT-01D 04e2076951d3 confirmé. Sélection explicite de lot validé non revendiqué, liste tenant filtrée et pagination serveur, contrôle transactionnel maintenu. Création 119/119 génériques, édition 114/119 ; 272/272 suites locales et contrôle KPI réussis. 5 éditions à lot canonique, PostgreSQL isolé et recette restent à prouver. Production NO-GO.

### 8.15 INT-01F — édition des réservations
INT-01E 9dba85cf48af confirmé. Édition 119/119 génériques, champs canoniques immuables côté client et serveur. 119 contrats raccordés en code avec contrôles synthétiques ; 273/273 suites locales et contrôle KPI réussis. Preuves DB, 54 spécialisés, 115 historiques, recette navigateur et P0 restent ouverts. Production NO-GO.

### 8.16 INT-02A — consultation finance
INT-01F 0d35f0fad3f5 confirmé. Quatre vues comptables spécialisées en lecture seule UI/API, contrôle RLS/permissions et migration SELECT préparée non exécutée. 274/274 suites locales et contrôle KPI réussis. Aucun posting ni clôture ni activation. 119 génériques intégrés ; 4 spécialisées en consultation partielle, 54 spécialisées restent à achever et 115 historiques à qualifier. Voir [INT-02](INT-02-integration-finance.md). Production NO-GO.

### 8.17 INT-02B — balance de travail
INT-02A e404ec2dd0d5 confirmé. Consultation par période, montants en centimes exacts, totaux globaux et distinction absence d'écritures. 5 vues comptables spécialisées partielles (sur 54), 275/275 suites locales et contrôle KPI réussis, pas de certification des états, lettrage/clôture/posting non activés. Règles expertes, preuve DB et recette restent. Production NO-GO.

### 8.18 INT-03A — référentiels achats/ventes
INT-02B 1b6d79437380 confirmé. Schéma versionné tiers/articles/tarifs et UI/API GET spécialisée, isolation et droit SELECT limité non activé, SQL non exécuté. Deux vues spécialisées référentiels partielles et consultation tarifs hors grille VEFA ; 7 vues spécialisées partielles au total, 276/276 suites locales et contrôle KPI réussis, les 54 restent à achever. Voir [INT-03](INT-03-integration-achats.md). Production NO-GO.

### 8.19 INT-04A — consultation immobilier canonique
INT-03A 0ad287b703df confirmé. Quatre vues de lecture du graphe ERP-05A, statut source et revendication séparés, migrations SELECT non exécutées. 277/277 suites locales et contrôle KPI réussis. Aucun transfert VEFA ou mutation ; 119 génériques conservent le circuit Preview, intégration canonique d'écriture et preuve concurrence restent. Voir [INT-04](INT-04-integration-immobilier.md). Production NO-GO.

### 8.20 INT-05A — registre mappings KPI
INT-04A b87c0e7af4bb confirmé. Registre versionné et consultation de couverture des 192 codes conservés, statut de mapping distinct de valeur ND, aucune mesure fabriquée. 278/278 suites locales et contrôle KPI réussis. SELECT limité non activé ; 192 mappings métier, extraction, snapshots, habilitations scope et recette restent à prouver. Voir [INT-05](INT-05-integration-bi.md). Production NO-GO.

### 8.21 INT-06A — habilitations RH
INT-05A 4bf4a15aa418 confirmé. Registre versionné et consultation de ses propres compteurs d'habilitation RH/paie, RLS sujet+tenant, zéro dossier ou bulletin exposé. Migration non exécutée, 279/279 suites locales et contrôle KPI réussis, contrôle par salarié/audit et règles RH/paie restent, aucun formulaire RH spécialisé achevé. Voir [INT-06](INT-06-integration-rh.md). Production NO-GO.

### 8.22 INT-07A — administration/workflow
INT-06A 11fdbfd2faee confirmé. Consultation agrégée des adhésions et de la société Business admin uniquement, file d'approbation générique sans mutation ; SaaS/Portail distincts et non ouverts. Voir [INT-07](INT-07-integration-admin.md) et [matrice 54](INT-SPECIALISES-54.md) : 11 consultations partielles, 2 habilitations seules, 41 non raccordés, 0 parcours spécialisé achevé. 280/280 suites locales et contrôle KPI réussis. Preuves DB, recette et 13 P0 restent. Production NO-GO.

### 8.23 INT-SQL-01 — preuve SQL locale
INT-07A c30715e78cd1 confirmé. Onze scripts SQL exécutés sur PGlite avec pgcrypto, données synthétiques, rôle applicatif, création/modification, relecture et séparation des sociétés A/B, consultations INT-02 à INT-07. 281 suites locales et contrôle KPI réussis. Cette preuve embarquée ne valide ni PostgreSQL hébergé, ni la concurrence multiconnexion, ni les migrations ou sauvegardes de l'environnement cible. 13 portes P0 ouvertes, production NO-GO.

### 8.24 INT-HIST-01 — qualification historique
INT-SQL-01 6a8c31bf1a46 confirmé. Les 115 historiques sont inventoriés par ordinal et les 409 champs requis éditables contrôlés individuellement (présence). Matrice [INT-HISTORIQUES-115](INT-HISTORIQUES-115.md) de 1 645 champs, 8 indicateurs formulaire source manquant, 52 indicateurs champ source manquant, 38 requis en lecture seule, 361 listes/relations à vérifier. Aucune écriture serveur, validation métier et provenance encore nécessaires. 282 suites locales et contrôle KPI réussis. Production NO-GO.

### 8.25 INT-07B — journal d'audit agrégé
INT-HIST-01 142e6119b8fb confirmé. Consultation agrégée par action du journal générique, administrateur Business, tenant de session et droits append-only contrôlés. Flag dédié inactif. Tests SQL embarqués A/B et refus des droits excessifs. 283 suites locales et contrôle KPI réussis. Matrice spécialisée : 12 consultations partielles, 2 habilitations seules, 40 non raccordés, 0 parcours complet. Chaîne d'audit, preuve PostgreSQL distante et 13 P0 restent. Production NO-GO.

### INT-02C — Lettrage, reprise Finance (01/01/2027)
Consultation partielle des lignes comptables postées d'une période. Matrice 54 : 13 consultations partielles, 2 habilitations seules, 39 non raccordés ; 0 preuve métier complète. Lettrage durable, données auxiliaires et allocations non prouvés. P0 : 13 ouvertes ; production NO-GO.

### INT-03B — Référentiels commerciaux (01/01/2027)
Unités et devises observées dans les versions autoritatives actives ; 15 consultations partielles, 2 habilitations seules, 37 non raccordés, 0 preuve métier complète. Aucune certification fiscale, activation ou mutation. 13 P0 ouvertes.

### INT-04B — Immobilier (01/01/2027)
Consultation complémentaire Disponibilités avec agrégats et anomalies de sources ; portail locataire/acquéreur non activé. Matrice spécialisée inchangée (15/2/37), 13 P0 ouvertes.

### INT-06B — RH/Paie (01/01/2027)
Habilitations propres Congés & absences et Éléments de paie ; 15 consultations partielles, 4 habilitations seules, 35 non raccordés, 0 preuve métier complète. 13 P0 ouvertes.

### INT-08A — GED (01/01/2027)
Deux consultations agrégées de métadonnées uniquement ; 17 consultations partielles, 4 habilitations seules, 33 non raccordés, 0 preuve métier complète. Cloudinary non sollicité, migration distante non exécutée, 13 P0 ouvertes.

### INT-HIST-02 — Registre unique 288
[Registre généré](REGISTRE-288.md) : 173 natifs (119 génériques + 54 spécialisés) + 115 historiques en brouillon, 288 entrées inventoriées avec statut explicite, contrôle anti-dérive. Les 115 décisions de fusion/migration restent non validées ; aucune donnée ni code privé ajouté, aucune écriture historique activée.

### INT-DB-01 — PostgreSQL distant
Voir [preuve PostgreSQL](INT-DB-01-PREUVE-POSTGRESQL.md). Neon FREE dédié, 12 migrations sur branche isolée, 25 tables FORCE, A/B sans fuite, concurrence unique et restauration point-in-time. Aucun secret ni production. Les 13 P0 restent ouvertes jusqu'à preuve complète.

### INT-SEC-FIN-OCR — Preuves ciblées
[Preuves](INT-SEC-FIN-OCR-PREUVES.md) : refus rôle réplication, chaîne et rollback audit distants, écriture équilibrée puis refus différé/immutabilité SQL, trois documents OCR fictifs reconnus. Pas d'auth/MFA distante, de posting métier, de Cloudinary ni de preuve finale. 13 P0 ouvertes.

### INT-REC-01 — Recette locale et P0
Chromium 1440/390/320 px, six états axe sans violation après deux corrections. Script de déploiement limité à Preview. Revue des 13 P0 dans [les preuves](INT-REC-01-PREUVES-NAVIGATEUR.md) ; 13 ouvertes, validation Preview et humaine requise.

### INT-09A — Exceptions / OCR / RH
Exceptions génériques par statut, file OCR à vérifier, habilitations employés/bulletins ciblées. 19 consultations partielles, 4 habilitations seules, 31 non raccordés. [Preuves](INT-09A-PREUVES.md). 13 P0 ouvertes.

### INT-HIST-03 — Plan de migration sans écriture
File ordinale 115 et contrôle de décisions/provenance/cible en dry-run, aucune décision supposée. [Preuves](INT-HIST-03-PLAN-DE-MIGRATION.md). 115 décisions à valider.

### INT-SEC-02 — MFA, CGNC et Cloudinary Free
Limite GED 10 Mio, secret MFA Base32 canonique et fenêtre bornée, refus version source nulle et compte ambigu. [Preuves](INT-SEC-02-PREUVES.md). Aucune activation, 13 P0 ouvertes.

### INT-REC-02 — Recette spécialisée locale
Deux panneaux à trois largeurs, clavier, purge de contexte/session et axe sans violation. [Preuves](INT-REC-02-PREUVES.md). API simulées, 13 P0 ouvertes.

### INT-09B — Versions GED
13e migration Neon additive, 26 tables FORCE RLS, versionnage empreintes isolé A/B. [Preuves](INT-09B-PREUVES.md). 20 consultations partielles, 4 habilitations seules, 30 non raccordés ; 13 P0 ouvertes.

### INT-09C — Circuits et délégations
14e migration, 28 tables FORCE RLS, propositions versionnées et contrôle sujet/tenant sans effet de permission. [Preuves](INT-09C-PREUVES.md). 22 partiels, 4 habilitations, 28 non raccordés ; 13 P0 ouvertes.

### INT-AUTH02 — Sessions durables
Contrôle PostgreSQL par sujet, JTI, révocation/inactivité et rejeu MFA. [Preuves](INT-AUTH02-PREUVES.md). P0 sessions non fermée sans preuve runtime.

### INT-SPECIAL01 — Propositions spécialisées
5 parcours typés versionnés, création/édition/soumission/revue, aucun effet métier. [Preuves](INT-SPECIAL01-PREUVES.md). 27 partiels, 4 habilitations seules, 23 non raccordés.

### INT-PORTAL01 — Six écrans portails
Dossiers par sujet, demandes et consentements, API dédiée, RLS, aucun envoi. [Preuves](INT-PORTAL01-PREUVES.md). 33 partiels, 4 habilitations seules, 17 non raccordés.

### INT-SAAS01 — Six écrans SaaS
Registres de simulation typés, références composites, opérateur SaaS distinct, zéro facturation. [Preuves](INT-SAAS01-PREUVES.md). 39 partiels, 4 habilitations seules, 11 non raccordés.

### INT-HR02 — Douze dossiers RH/Paie
Consultation synthétique sous habilitation par salarié, révocation effective, aucun calcul certifié. [Preuves](INT-HR02-PREUVES.md). 51 partiels, 0 habilitations seules, 3 non raccordés.

### INT-OPS03 — Sauvegarde et GED
Restauration fixture AES-GCM, manifestes et intentions GED sous périmètre. [Preuves](INT-OPS03-PREUVES.md). 54 partiels, 0 non raccordés, 0 habilitations seules, 13 P0 ouvertes.

INT-REC03 (01/01/2027) : 20 migrations cumulées et 44 FORCE RLS locales, 54 spécialisés partiels, 115 historiques à qualifier ; 0/13 P0, Preview ancienne. Voir [preuves INT-REC03](INT-REC03-PREUVES.md).

### INT-AUTH03 — Gestion personnelle des sessions
Liste des sessions et révocation ciblée/globale des autres sessions sous RLS. Voir [preuves](INT-AUTH03-PREUVES.md) et [to-do restante priorisée](TODO-RESTANT-FINALISATION.md). 54 spécialisés partiels, 115 historiques à qualifier, 0/13 P0.

### INT-AUTH04 — Récupération MFA
Codes de secours 128 bits hachés, consommation atomique, anti-rejeu, révocation des sessions, limitation par empreinte HMAC et journal append-only sans facteur secret. Tests Node ciblés + preuves PostgreSQL FREE réelle sur `preuve-migrations`. [Preuves](INT-AUTH04-PREUVES.md). Reste : login Vercel Preview avec téléphone, les autres migrations de preuve, 13 P0 ouvertes.

## Reprise intégrée FIN01 → REC04 — 2 janvier 2027

Les onze lots ont été traités par ordre, avec un commit vérifié et tests ciblés par lot. Suite complète finale : 327/327 commandes, 21 fichiers ciblés natifs ou sans base selon leur objet, Chromium 158 et OCR local. Neon FREE : 20 migrations manquantes appliquées sur preuve-migrations, 37 migrations au total, 55 tables FORCE RLS. Restauration exacte du témoin comptable synthétique hors Neon. Production NO-GO et 0/13 portes P0 fermées. Voir [to-do actuelle](TODO-RESTANT-FINALISATION.md), [architecture](ARCHITECTURE-REPRISE.md) et [preuve DATA01](DATA01-PREUVES.md). Restent la Preview sécurisée, les validations humaines et la sauvegarde complète hors site, sans usage de données réelles.

## Reprise P0 — 2 janvier 2027

HTTPS local et PostgreSQL TLS natif avec authentification réelle synthétique ; témoin d'audit indépendant de la base, copie Neon isolée complète et restauration locale native chiffrée intégrale ; garde FREE à échec fermé. Suite 330/330, 21 fichiers ciblés et recette Chromium/OCR réussis. Toujours 0/13 P0 fermées, production NO-GO : Preview distante, téléphone et acceptations métier, sauvegarde intégrale hors site durable, gouvernance GitHub/quotas FREE restent ouvertes. Voir [preuves et conditions exactes](P0-CLOTURE-PREUVES.md) et [to-do](TODO-RESTANT-FINALISATION.md).

### P0-09 — garde des octets
Correction du faux témoin GED reconstruit : octets privés obligatoires, contrôle canonique SQL et API, classification bloquée si le témoin physique manque. Migration 38 testée localement. P0-09 reste ouverte, voir [to-do](TODO-RESTANT-FINALISATION.md).

### P0-09 / P0-11 / P0-13 — réconciliation et exploitation
Migration 38 appliquée sur Neon preuve-migrations : octets GED persistants, double revue et refus B. Connexion indépendante toujours refusée. Scanner local redigé des motifs et test d'historique synthétique ; quotas pondérés et réseau Neon relevés. Garde FREE renforcée, 331/331 commandes réussies, 0/13 P0 fermées. Voir [preuves](P0-CLOTURE-PREUVES.md).

### P0-07 — témoin signé
Checkpoint Ed25519 sur chaîne synthétique, cadence et continuité testées. Preuve ponctuelle réelle sur Neon, pas d'autorité durable/schedule activé. P0-07 ouverte. Détails [preuves P0](P0-CLOTURE-PREUVES.md).

Suite finale 332/332 ; contrôle de snapshot 804 fichiers sans motif détecté, 38 migrations/55 FORCE RLS sur branche de preuve. Production NO-GO.
