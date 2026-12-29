# DIAVICIN — Benchmark externe ERP immobilier complet (Maroc)

> **Date de recherche : 28 décembre 2026.** Langue cible : français. Contrainte : offres **FREE / gratuites** au démarrage, sans verrouillage propriétaire.
> **Règle absolue : patterns uniquement.** Aucun code, schéma, texte d'interface ou modèle de données copié d'un projet copyleft (GPL / AGPL / LGPL). On s'inspire de *fonctions* et de *principes d'architecture* publics, on réimplémente de zéro. Aucun secret dans ce document.
> **Limite générale :** ce benchmark ne remplace ni un expert-comptable, ni un notaire, ni un conseil juridique/fiscal marocain. Les taux, seuils et textes cités doivent être revérifiés à la date d'usage (lois de finances annuelles).

---

## 1. Résumé exécutif

| Constat | Conséquence pour DIAVICIN |
|---|---|
| Aucun ERP open source mature n'est « immobilier-promoteur marocain » natif. Les ERP génériques (ERPNext, Odoo, Dolibarr, Tryton, Axelor, OFBiz) couvrent finance/RH/achats/CRM/projets, mais pas VEFA, échéanciers acquéreurs, TVA immobilière marocaine, syndic, ni coût de revient par programme. | Construire un **noyau métier immobilier marocain** propre, et emprunter aux ERP génériques leurs *patterns* (partie double, axes analytiques, workflow d'approbation, RBAC, audit). |
| Les projets immobiliers open source récents (REMSFAL, Parcelis, zite/property-management, BrokerOS) sont centrés gestion locative / vente d'agence, souvent jeunes, parfois non production-ready, licences AGPL/GPL/MIT variables. | S'en inspirer pour les écrans locatif/ticketing/portails, **ne pas les forker** sans analyse de licence ; vérifier maturité avant tout réemploi. |
| Le chantier exige une logique que l'ERP générique n'a pas : budget par lot/code de coût, engagements (commandes + sous-traitance), situations de travaux, retenue de garantie, avenants, avancement, reste à engager / reste à facturer. | Module chantier dédié, relié à la comptabilité analytique par programme. |
| Au Maroc, l'unité de pilotage n'est pas la société mais le **programme** : foncier et en-cours en stocks, avances acquéreurs au passif, CA à l'acte définitif, TVA sur (prix − terrain). | Axe analytique obligatoire `société > programme > tranche/bâtiment > lot` sur **toutes** les écritures, factures, paiements, temps. |
| « Free » ≠ gratuit à exploiter : licence 0, mais hébergement, sauvegardes, mises à jour, formation et support coûtent du temps. Reddit et les revues convergent là-dessus. | Budgeter l'exploitation, l'export ouvert des données et la formation dès le départ ; éviter les fonctions payantes cachées (open-core). |
| Facteurs d'échec ERP les plus cités par la littérature : formation insuffisante, manque de préparation organisationnelle, mauvaise gestion du changement, désalignement métier. | Déploiement par lots métier, référents par poste, données de référence propres avant les écrans. |

**Recommandation d'architecture (pattern, pas un produit) :** monolithe modulaire d'abord (un déploiement, modules internes à frontières nettes), base PostgreSQL, isolation multi-société/multi-tenant par Row Level Security, API versionnée, jobs asynchrones pour imports/exports/notifications, journal d'audit immuable, sauvegardes testées. Microservices seulement si une charge réelle l'exige — REMSFAL montre le coût d'une architecture microservices Java/Quarkus pour un périmètre locatif, disproportionné pour un démarrage FREE.

---

## 2. Méthode et sources

Recherche du 28/12/2026 : web général, GitHub (README/licences via résultats indexés), synthèses de discussions Reddit (r/selfhosted, r/Odoo, r/ERP, r/smallbusiness via agrégateurs — accès direct Reddit non indexé ce jour, voir limites §12), revues scientifiques/systématiques sur l'implémentation ERP, guides marocains comptabilité/paie/protection des données, référentiels sécurité OWASP.

Chaque affirmation importante est rattachée à une source datée en §13. Les comparatifs commerciaux récents (2026) sont utilisés pour les licences/versions, croisés entre au moins deux sources quand possible ; ils restent des sources secondaires à revérifier dans les dépôts officiels avant décision.

---

## 3. Panorama des ERP open source (patterns à emprunter, pas à copier)

| Système | Licence (vérifiée dans les comparatifs 2026) | Stack | Forces (pattern) | Limites pour DIAVICIN | À emprunter comme pattern |
|---|---|---|---|---|---|
| **ERPNext** (Frappe) | GPL-3.0 ; framework Frappe MIT | Python/JS, MariaDB, Redis | Suite complète sans paywall : compta partie double multi-société/multi-devise, centres de coûts, achats, stock, projets, CRM, RH/paie (Frappe HR). | Pas d'immobilier natif ; pas de facturation d'avancement chantier/retenue sans personnalisation ; exploitation lourde (MariaDB/Redis/workers) ; courbe d'apprentissage signalée sur Reddit. | Compta « ledger-first » : tout mouvement (stock, facture, paie) génère une écriture ; dimensions analytiques ; documents avec workflow (brouillon → soumis → annulé, jamais supprimé). |
| **Odoo Community** | LGPL-3.0 ; Enterprise propriétaire (OEEL-1.0) | Python, PostgreSQL | Plus grand écosystème d'apps, UX moderne, CRM/ventes/achats/stock/projets modulaires par app installable. | Open-core : compta complète, paie, signature, documents, immobilier officiel souvent Enterprise payant ; personnalisation profonde = migrations coûteuses (retours Reddit). | Modèle « apps activables par société », vues liste/formulaire/kanban/pivot homogènes, chatter/activités sur chaque document. |
| **Dolibarr** | GPL-3.0 | PHP, MySQL/MariaDB/PostgreSQL | Léger, hébergement PHP bon marché, modules activables un par un, CRM/facturation/stock/projets/temps. | Compta et coût chantier basiques ; pas de fabrication/chantier profond ; UX utilitaire. | Simplicité d'activation des modules, permissions par module, déploiement sobre compatible FREE. |
| **Tryton** | GPL-3.0, sans édition propriétaire | Python, PostgreSQL | Rigueur comptable/financière, modèle de données cohérent, modulaire. | Austère, assemblage requis, UX et écosystème plus petits. | Discipline du modèle comptable, périodes fiscales, règles de taxes versionnées. |
| **Axelor Open Suite** | AGPL-3.0 (communauté) | Java, PostgreSQL | Low-code, large couverture (compta, RH, CRM, projets, production). | AGPL = obligation source en SaaS modifié ; offres Pro/Enterprise payantes pour certains connecteurs/BI. | Génération d'écrans/processus par métadonnées — à réimplémenter simplement, sans reprendre leur code. |
| **Apache OFBiz** | Apache-2.0 (permissive) | Java | Framework + apps (compta multi-org, commandes, entrepôt, CRM) ; licence permissive compatible produit fermé. | C'est une boîte à outils, pas un ERP clé en main ; exige une équipe Java. | Séparation services métier / entités / règles ; multi-organisation. |
| **iDempiere / ADempiere / metasfresh** | GPL-2.0 | Java | Héritage ERP industriel, compta et logistique profondes. | Complexité, communauté plus réduite, pas d'immobilier. | Référence historique sur les règles comptables automatiques (posting rules). |

Sources licences/versions : comparatifs 2026 croisés (DeployOpen, Legends of the Rise vérifié sur GitHub en juil. 2026, MobileFirstHQ licences vérifiées dans les dépôts le 30/11/2026, Kurums vérifié le 24/10/2026) — voir §13. **À revérifier dans chaque dépôt officiel avant tout réemploi de code.**

### 3.1 Projets immobiliers / locatifs open source

| Projet | Licence annoncée | Périmètre | Maturité / limite | Pattern utile |
|---|---|---|---|---|
| REMSFAL (backend) | à vérifier dans le dépôt | Gestion résidentielle/commerciale : patrimoine hiérarchique (site > bâtiment > logement/local), baux, portail locataire, ticketing maintenance avec pièces jointes et timeline, prestataires/devis/commandes, standard GAEB (BTP allemand). Microservices Java/Quarkus, PostgreSQL + Cassandra, Liquibase. | Architecture lourde pour du FREE ; contexte allemand. | Hiérarchie patrimoniale, ticket maintenance avec historique complet, portails par rôle (gestionnaire/locataire/prestataire). |
| Parcelis | AGPL-3.0 | Portefeuille locatif : biens, unités, locataires, baux, maintenance, revenus, tableau d'occupation. Monorepo TypeScript, PostgreSQL. | **Explicitement « not production ready »** dans son README indexé en déc. 2026. | Dashboard occupation/impayés, séparation par organisation. |
| zite/property-management | MIT | Locatif : baux, loyers, maintenance, compta propriétaire en partie double, portail résident/propriétaire/fournisseur, tâches automatisées (renouvellements, assurances). | Dépend de la plateforme Zite (hébergement/auth/base fournis par l'éditeur) ; jeune (déc. 2026). | Double application bureau/portail sur une même base ; automatisations quotidiennes ; compta par bien. |
| BrokerOS | AGPL-3.0 (+ offres managées) | Vente immobilière : rôles commerciaux, inventaire par tour/unité, fiches de coût, visites GPS, post-vente, commissions partenaires. | Source promotionnelle de l'éditeur ; à auditer avant confiance. | Matrice d'unités (grille lots par étage/statut), fiche de coût acquéreur, commissions d'apporteurs. |
| EspoCRM / SuiteCRM / Twenty | GPL-3.0 / AGPL-3.0 selon projet | CRM générique, extension immobilière basique (biens/demandes) pour EspoCRM. | Pas de compta/chantier ; tout le métier à construire. | Matching bien ↔ demande, pipeline commercial. |
| ERP Agile — module Immobilier | Premium (propriétaire) | Locatif (lots, baux, loyers, quittances, impayés, dépôts, relevés de gérance), transaction (mandats, visites, offres), syndic (tantièmes, appels de fonds, AG), promotion (programmes, lots, réservations, échéanciers). | Payant, non open source. | **Checklist fonctionnelle francophone** des 4 métiers : locatif, transaction, syndic, promotion — utile comme cahier des charges, sans copier. |

**Conclusion §3 :** aucun de ces projets ne couvre le promoteur marocain de bout en bout. DIAVICIN doit être un développement propre, modulaire, dont la valeur est le métier marocain + l'intégration finance/chantier/commercial.

---

## 4. Licences : ce qu'elles imposent (et la règle DIAVICIN)

| Famille | Exemples | Obligation principale | Déclencheur | Risque pour un SaaS fermé |
|---|---|---|---|---|
| Permissive | MIT, BSD, Apache-2.0 | Conserver notices ; Apache ajoute licence brevets + fichier NOTICE. | Distribution | Faible. Réemploi possible avec attribution. |
| Copyleft faible | LGPL-3.0, MPL-2.0 | Modifications de la bibliothèque (LGPL) ou des fichiers couverts (MPL) restent ouvertes ; reliaison possible. | Distribution d'un ensemble combiné | Moyen : isoler, ne pas modifier le cœur sans publier. |
| Copyleft fort | GPL-2.0/3.0 | Œuvre dérivée distribuée sous GPL avec sources correspondantes. L'usage réseau seul n'est pas une « conveyance » en GPL-3.0. | Distribution de copies | Élevé si on distribue/forke ; l'hébergement interne seul ne déclenche pas, mais tout code copié contamine. |
| Copyleft réseau | AGPL-3.0 | Comme GPL **plus** : offrir les sources modifiées aux utilisateurs qui interagissent via le réseau (§13). | Usage SaaS d'une version modifiée | **Élevé : c'est le piège SaaS.** Ne pas baser DIAVICIN sur du code AGPL modifié sans publier les sources. |
| Source-available | BSL, SSPL, Elastic | Restrictions d'usage concurrent ; **pas** open source au sens OSI. | Selon texte | À traiter comme propriétaire. |

**Règles DIAVICIN :**
1. **Aucune copie de code GPL/AGPL/LGPL** dans le produit ; patterns et idées seulement (les idées/fonctions ne sont pas protégées comme le code, mais ne pas recopier structures, textes, schémas détaillés).
2. Dépendances : privilégier MIT/Apache-2.0/BSD ; inventorier chaque dépendance (SBOM), conserver les notices, scanner les licences en CI.
3. Si un jour un composant copyleft est indispensable : l'isoler en processus/service séparé, documenter, et prendre un avis juridique avant.
4. Choisir explicitement la licence de DIAVICIN lui-même (propriétaire, ou open source assumé) — ne pas laisser le flou décider.

Sources : guides licences vérifiés sur les textes MIT/Apache/GPL/AGPL/LGPL/MPL, SPDX 3.29.0 (16/09/2026), définition OSI — §13. Ceci n'est pas un avis juridique.

---

## 5. Cartographie complète des postes d'une société immobilière marocaine

Un ERP « tous postes » doit servir chaque fonction, avec ses documents, ses validations et ses indicateurs. Voici la cartographie cible, déduite des modules ERP génériques + métier immobilier + chantier + contexte marocain.

### 5.1 Direction / pilotage
- Tableaux de bord par société et par programme : marge prévisionnelle actualisée, trésorerie prévisionnelle, avancement chantier vs planning, ventes/réservations, impayés acquéreurs/locataires, engagements fournisseurs.
- Budgets annuels, reforecast, écarts ; seuils d'alerte ; validation des engagements au-delà de seuils.
- Consolidation multi-sociétés (SCI, sociétés de programme), éliminations simples, reporting groupe.

### 5.2 Foncier / développement / montage
- Prospection foncière : parcelles, titre foncier, statut (melkia/titré/réquisition), zonage, COS/CUS, contraintes urbanisme, prix, négociation, compromis.
- Études de faisabilité : bilan promoteur prévisionnel (foncier, travaux, honoraires, frais financiers, commercialisation, marge), scénarios prix de vente, sensibilité.
- Autorisations : permis de construire/lotir, délais de validité, permis d'habiter/certificat de conformité, taxes d'opérations de construction, suivi Rokhas et pièces.
- Montage juridique/financier : structure porteuse, financement bancaire (crédit promoteur), garanties, séquestres.

### 5.3 Technique / chantier / travaux
- Décomposition du programme : tranches, bâtiments, lots ; métrés, descriptifs, plans et versions (GED technique).
- Budget travaux par lot de travaux/code de coût ; marchés de travaux et sous-traitance ; ordres de service ; avenants.
- Situations de travaux mensuelles : avancement %, montants cumulés, retenue de garantie, pénalités de retard, révision de prix si prévue.
- Planning (Gantt simplifié), jalons, journal de chantier, rapports photos, non-conformités/réserves, réception provisoire/définitive, levée de réserves, garantie décennale/SAV.
- Achats chantier : demandes d'achat, consultations, bons de commande, réceptions, stock magasin chantier, sorties matière, location d'engins, carburant.
- QSE : plans de sécurité, visites, incidents/accidents, EPI, conformité sous-traitants (assurances, attestations), déchets.

### 5.4 Commercial / CRM / marketing
- Prospects/leads multi-canal, qualification, relances, visites, offres ; pipeline par commercial et par programme.
- Grille des lots en temps réel : statut (disponible, réservé, vendu, bloqué), prix, surface, étage, orientation ; blocage temporaire anti-double-vente (verrou transactionnel).
- Réservation, contrat préliminaire VEFA, échéancier acquéreur selon avancement, appels de fonds, relances impayés, pénalités contractuelles, désistements/remboursements.
- Commissions internes et apporteurs d'affaires ; campagnes marketing, coût par lead/vente ; showroom/événements.
- Après-vente : remise des clés, procès-verbal, réclamations, garanties.

### 5.5 Juridique / notaire / conformité
- Dossiers acquéreurs : pièces d'identité, justificatifs, conformité ; suivi notaire (acte préliminaire, acte définitif, éclatement des titres, mainlevées).
- Contrats types versionnés, clauses, signatures (papier scanné ou électronique selon cadre applicable) ; registre des actes et échéances.
- Contentieux, recouvrement, assurances (TRC, décennale, RC), sinistres.
- Protection des données personnelles : loi 09-08 / CNDP (déclaration ou autorisation selon traitement, finalités, droits d'accès/rectification/opposition, encadrement des transferts à l'étranger).

### 5.6 Finance / comptabilité / trésorerie / fiscalité / contrôle de gestion
- Comptabilité générale CGNC, plan comptable marocain, journaux, périodes, clôtures, états de synthèse (bilan, CPC, ESG, TF), liasse fiscale.
- Comptabilité par programme (analytique obligatoire) : coût de revient complet (foncier + frais accessoires + études + travaux + frais financiers + commercialisation), stocks et en-cours, marge à l'achèvement.
- VEFA : avances acquéreurs au passif jusqu'à l'acte définitif ; CA à la livraison/acte ; échéanciers et encaissements séparés du CA.
- TVA immobilière : base = prix de cession − prix du terrain (actualisé selon règles en vigueur), taux normal 20 % cité par les guides 2026, crédit de TVA structurel pendant le chantier, déclarations périodiques ; TVA sur travaux en amont déductible sous conditions documentaires.
- IS, cotisation minimale (attention à l'exercice des livraisons), droits d'enregistrement, conservation foncière, TNB (taxe sur terrains urbains non bâtis) avec exonérations temporaires bornées, taxes communales.
- Trésorerie : prévisions par programme, rapprochement bancaire, effets/chèques, cautions et garanties bancaires, lignes de crédit, intérêts intercalaires.
- Contrôle de gestion : budgets par programme, engagé vs réalisé vs reste à engager, coût au m², marge prévisionnelle recalculée à chaque clôture, alertes de dérive.
- Facturation fournisseurs/clients, retenues à la source applicables, paiements, lettrage, balance âgée.

> **Avertissement fiscal/comptable :** les guides marocains 2026 cités décrivent notamment : foncier et constructions destinées à la vente en **stocks** (pas immobilisations), versements VEFA en **avances au passif**, CA à l'**achèvement/acte définitif**, TVA 20 % sur prix diminué du terrain, lois 44-00 et 107-12 sur la VEFA, échelonnement type des versements (réservation, contrat préliminaire, lancement, phases de travaux, livraison), permis de construire (loi 12-90), lotissements (loi 25-90). **Chaque règle doit être confirmée par l'expert-comptable et les textes officiels (CGI, loi de finances de l'année) avant paramétrage.** Le logiciel doit donc rendre taux, bases, échéanciers et règles **paramétrables et datés**, jamais codés en dur.

### 5.7 RH / paie / administration du personnel
- Dossier salarié, contrats, période d'essai, avenants ; organigramme, postes, chantiers d'affectation.
- Temps et présence : pointage bureau/chantier, heures supplémentaires, absences, congés, déplacements/indemnités.
- Paie marocaine paramétrable et datée : SMIG, ancienneté, primes ; CNSS (prestations sociales plafonnées), AMO, allocations familiales, taxe de formation professionnelle ; IR retenu à la source (barème, frais professionnels, charges de famille) ; CIMR si adhésion.
  - Ordres de grandeur cités par les guides 2026 (à revérifier) : salarié 6,74 % (CNSS 4,48 % plafonné à 6 000 MAD + AMO 2,26 %), employeur 21,09 % (8,98 % plafonné + 6,40 % AF + 4,11 % AMO + 1,60 % TFP) ; Damancom avant le 10 du mois suivant ; IR reversé le mois suivant ; état 9421 annuel avant le 1er mars ; bulletins à chaque paiement ; livre de paie conservé.
- Recrutement, formation, évaluation ; médecine du travail, accidents du travail ; solde de tout compte, certificats.
- Main-d'œuvre chantier : journaliers/tâcherons, sous-traitance de main-d'œuvre — vigilance conformité CNSS et traçabilité des présences.

### 5.8 Achats / stock / logistique / parc matériel
- Référentiel articles/services, fournisseurs et qualification (RC, IF, ICE, attestations fiscales/CNSS, assurances), contrats-cadres, prix.
- Cycle achat complet : demande → consultation/devis → commande → réception → facture → paiement, avec rapprochement 3 voies et seuils d'approbation.
- Stock multi-magasins (central + chantiers), inventaires, valorisation, seuils, transferts ; matériel et engins : parc, maintenance préventive/curative, affectations, coûts d'utilisation refacturés aux programmes.

### 5.9 Gestion locative / syndic / patrimoine (si activité exercée)
- Locatif : lots, baux, loyers et charges, quittances, indexation, dépôts de garantie, impayés et relances, relevés de gérance propriétaires, renouvellements/résiliations, état des lieux, maintenance.
- Syndic de copropriété : tantièmes, budgets prévisionnels, appels de fonds, AG et procès-verbaux, travaux votés, impayés copropriétaires.
- Patrimoine propre : immobilisations, amortissements, assurances, taxes foncières, cessions.

### 5.10 Relation client / SAV / portails
- Portail acquéreur : échéancier, appels de fonds, reçus, documents, avancement du programme, demandes SAV.
- Portail locataire/copropriétaire, portail fournisseur/sous-traitant (commandes, situations, factures, attestations), portail salarié (bulletins, congés).
- Ticketing avec SLA, pièces jointes, historique, notifications e-mail/SMS/WhatsApp (selon consentements et coûts — hors FREE si payant).

### 5.11 Système d'information / GED / BI
- GED : classement par programme/lot/dossier, versions, OCR, recherche plein texte, durées de conservation, signatures et tampons horodatés.
- Référentiels maîtres (tiers, articles, comptes, programmes, lots) avec dédoublonnage et validation.
- BI : entrepôt de reporting séparé de la base transactionnelle si volume ; exports Excel/CSV ouverts ; API pour banque, comptable externe, portails d'annonces.
- Administration : utilisateurs, rôles, permissions fines, journal d'audit, sauvegardes/restauration, environnements (dev/test/prod).

---

## 6. Modules DIAVICIN déduits du benchmark (découpage produit)

| # | Module | Contenu minimal viable | Dépendances |
|---|---|---|---|
| 1 | Socle | Sociétés, utilisateurs, rôles/permissions, audit, paramètres datés (taux, seuils), GED, notifications, imports/exports | — |
| 2 | Référentiels | Tiers (clients, fournisseurs, sous-traitants, apporteurs), articles/services, programmes/tranches/bâtiments/lots | Socle |
| 3 | CRM & ventes | Leads, pipeline, grille des lots, réservations, VEFA, échéanciers, appels de fonds, commissions | Référentiels |
| 4 | Chantier | Budgets par code de coût, marchés, situations, retenues, avenants, planning, journal, réserves/réceptions | Référentiels, Achats |
| 5 | Achats & stock | Demandes, consultations, commandes, réceptions, stock magasins/chantiers, parc matériel | Référentiels |
| 6 | Finance | Compta générale + analytique programme, facturation, trésorerie/banque, TVA/fiscalité paramétrée, clôtures, états | Tous (posting) |
| 7 | RH & paie | Dossiers, temps/congés, paie CNSS/AMO/IR paramétrée, bulletins, déclarations | Socle, Finance |
| 8 | Locatif & syndic | Baux, loyers/quittances, impayés, gérance ; tantièmes, appels de fonds, AG | Référentiels, Finance |
| 9 | Juridique & conformité | Contrats versionnés, dossiers notaire, assurances, contentieux, registre CNDP | GED |
| 10 | Portails & SAV | Acquéreur, locataire, fournisseur, salarié ; tickets et SLA | CRM, Chantier, RH |
| 11 | Pilotage | Dashboards direction/programme, budgets, marge prévisionnelle, trésorerie prévisionnelle, alertes | Finance, Chantier, Ventes |

**Ordre de construction conseillé (valeur d'abord, risque comptable maîtrisé) :** Socle + Référentiels → CRM/Ventes + grille des lots → Achats/Chantier (engagements) → Finance (posting, analytique) → RH/Paie → Locatif/Syndic → Portails → BI avancée. La comptabilité doit être *conçue* dès le début (chaque document métier prévoit son écriture), même si son interface arrive après.

---

## 7. Patterns fonctionnels à retenir (sans copie)

1. **Document + workflow + écriture** (ERPNext/Odoo) : tout document métier a un cycle brouillon → validé → annulé (contre-passation), jamais de suppression silencieuse ; la validation génère les écritures et mouvements de stock.
2. **Axes analytiques obligatoires** : société, programme, tranche, lot, code de coût, nature — imposés par le schéma, pas par la discipline des utilisateurs.
3. **Engagé / réalisé / reste** (chantier) : budget, engagements signés (commandes + marchés + avenants), facturé, payé, reste à engager, reste à facturer, prévision fin de chantier (estimate-at-complete).
4. **Situation de travaux** : avancement cumulé par ligne de marché, déduction du déjà facturé, retenue de garantie, pénalités, net à payer — avec validation technique puis financière (double regard).
5. **Grille des lots transactionnelle** : un lot ne peut être réservé/vendu deux fois ; blocage temporaire avec expiration ; historique complet des statuts et prix.
6. **Échéancier acquéreur piloté par événements** : appels de fonds déclenchés par jalons d'avancement constatés, pas seulement par dates ; relances graduées ; reçus et solde en temps réel.
7. **Rapprochement 3 voies achats** : commande / réception / facture ; blocage paiement si écart ou attestation fournisseur expirée (assurance, conformité).
8. **Paramètres datés** : taux TVA, CNSS, AMO, IR, SMIG, seuils — chaque jeu de paramètres a une date d'effet ; les calculs passés restent reproductibles.
9. **Portails par rôle sur la même base** (REMSFAL, zite) : acquéreur/locataire/fournisseur/salarié voient uniquement leurs données ; mêmes objets, vues restreintes.
10. **Ticketing maintenance/SAV** avec timeline, pièces jointes, affectation prestataire, devis/commande liés.
11. **Chatter/activités** sur chaque dossier : commentaires, tâches, échéances, pièces — la mémoire du dossier ne vit pas dans les e-mails.
12. **Imports assistés** : modèles CSV/Excel avec contrôle, rapport d'erreurs ligne par ligne, import en deux temps (simulation puis validation) — décisif pour la reprise de données.
13. **Exports ouverts partout** : CSV/Excel/PDF, API documentée — condition de confiance et de sortie (leçon Reddit : « plan the exit »).

---

## 8. Architecture de production (critères)

### 8.1 Forme générale
- **Monolithe modulaire** au départ : un backend, modules internes à frontières explicites (pas d'accès croisé aux tables hors API interne), déploiement unique compatible FREE. Extraction en services seulement sur preuve de charge ou d'équipe.
- **Base PostgreSQL** : transactions ACID (indispensable finance/stock/lots), contraintes d'intégrité en base (unicité, clés étrangères, checks), migrations versionnées et réversibles, Row Level Security pour l'isolation.
- **Multi-société / multi-tenant** : identifiant de société/tenant sur chaque table métier ; le tenant vient de la **session vérifiée**, jamais d'un paramètre client ; RLS en défense en profondeur + tests d'isolation A/B automatisés.
- **API** : REST versionnée (ou équivalent), OpenAPI, pagination par curseur, clés d'idempotence sur les écritures sensibles (paiements, appels de fonds), erreurs sans fuite interne.
- **Asynchrone** : file de jobs pour imports, exports lourds, PDF, notifications, OCR ; reprise et journal des échecs ; limites par tenant pour éviter le « noisy neighbor ».
- **Fichiers** : stockage objet ou disque avec URLs signées à durée courte ; antivirus/scan à l'upload ; types et tailles contrôlés ; jamais d'exécution de fichier uploadé.
- **Argent** : types décimaux exacts (jamais de flottants), arrondis explicites, devise MAD par défaut, multi-devise seulement si besoin réel.
- **Temps** : fuseau Africa/Casablanca pour l'affichage, stockage UTC, dates métier distinctes des horodatages techniques.

### 8.2 Contraintes FREE (à vérifier aux quotas du moment)
- Les offres gratuites d'hébergement/base imposent quotas (stockage, connexions, bande passante, mise en veille, rétention de sauvegardes). **Vérifier les limites officielles à la date de déploiement** et concevoir pour : connexions poolées, requêtes indexées, pas de polling agressif, exports différés, images compressées.
- Sauvegardes : ne pas dépendre uniquement du FREE — export chiffré périodique hors plateforme, **test de restauration** documenté (une sauvegarde non restaurée n'existe pas).
- Sortie possible : dump PostgreSQL + fichiers + documentation d'installation ; aucun service propriétaire indispensable au cœur.
- Coûts cachés à budgéter : domaine, e-mails transactionnels au-delà du quota, SMS/WhatsApp, OCR cloud, support, formation.

### 8.3 Sécurité (référentiels OWASP ASVS / API Top 10, NIST SSDF)
- Authentification : mots de passe hachés (Argon2/bcrypt/scrypt), MFA pour rôles sensibles, sessions courtes + refresh rotatif à usage unique, verrouillage progressif, récupération sécurisée.
- Autorisation **côté serveur à chaque requête**, par permissions (pas seulement par rôle), contrôle d'appartenance à l'objet (anti-BOLA/IDOR) et au tenant ; refus par défaut (fail closed).
- Validation d'entrée systématique, requêtes paramétrées, encodage de sortie (XSS), CSRF, en-têtes de sécurité, CSP stricte, TLS partout, chiffrement au repos.
- Secrets hors code et hors base applicative : variables d'environnement chiffrées de la plateforme ; démarrage refusé si secret absent ; rotation documentée. **Aucun secret dans Git, les docs ou le chat.**
- Audit : journal append-only des actions sensibles (qui, quoi, quand, avant/après), exportable, protégé contre la modification par les rôles métier.
- Chaîne d'approvisionnement : dépendances épinglées, lockfile, scan vulnérabilités + licences en CI, SBOM, mises à jour planifiées.
- Données personnelles (loi 09-08/CNDP) : finalités déclarées, minimisation, durées de conservation, droits des personnes, contrats sous-traitants, encadrement des transferts à l'étranger (hébergement hors Maroc = point de vigilance juridique).
- Tests d'isolation tenant inspirés du guide OWASP WSTG (deux tenants A/B, objets marqués, tentatives croisées lecture/écriture/export/job).

### 8.4 Qualité et tests (portes de production)
| Niveau | Exemples DIAVICIN | Porte |
|---|---|---|
| Unitaires | Calculs TVA, échéancier VEFA, retenue de garantie, paie CNSS/IR, arrondis | CI verte obligatoire |
| Intégration | Posting comptable d'une situation de travaux ; réservation concurrente du même lot ; rapprochement 3 voies | CI verte |
| Isolation/sécurité | Tenant A ne lit/écrit/exporte rien de B ; permissions par rôle ; BOLA | Bloquant release |
| E2E parcours critiques | Lead → réservation → appel de fonds → encaissement ; demande d'achat → paiement ; paie mensuelle complète | Avant mise en production |
| Données | Migrations sur copie de production anonymisée ; import de reprise simulé | Avant bascule |
| Exploitation | Restauration sauvegarde chronométrée ; reprise après échec de job ; quotas FREE | Drill périodique |
| Accessibilité/UX terrain | Formulaires chantier sur mobile, contrastes, cibles tactiles, français clair (+ arabe/anglais si décidé) | Recette métier |

### 8.5 Exploitation
- Environnements séparés dev/test/prod ; aucune donnée réelle en test sans anonymisation.
- Observabilité : logs structurés sans données sensibles, métriques, alertes (erreurs, jobs en échec, quotas, certificats), page de statut interne.
- Releases : changelog, migrations testées, plan de retour arrière, fenêtre de maintenance annoncée ; pas de déploiement le jour de paie/clôture.
- Support : référents métier par poste, base de connaissances en français, formation (facteur d'échec n°1 dans la littérature).

---

## 9. Ce que disent Reddit et les utilisateurs (synthèse prudente)

Accès direct Reddit non indexé le 28/12/2026 ; synthèse via agrégateurs de discussions r/selfhosted, r/Odoo, r/ERPNext, r/ERP, r/smallbusiness (voir limites). Thèmes récurrents :

- **Odoo** : modularité et UX appréciées ; frustration open-core (fonctions essentielles en Enterprise) ; personnalisation profonde = migrations difficiles ; auto-hébergement exigeant en sécurité/persistance.
- **ERPNext** : tout gratuit sans paywall, personnalisable ; mais « massif », courbe d'apprentissage raide, maintenance réelle (« il faut quelqu'un qui le maintient »), interface jugée fonctionnelle mais datée ; l'implémentation devient un projet coûteux si on veut tout configurer.
- **Dolibarr** : cité comme alternative simple et vraiment ouverte pour petites structures.
- **Questions récurrentes PME** : ai-je vraiment besoin d'un ERP (test : stocks/factures/clients incohérents chaque semaine) ; coût total première année (licences + implémentation + formation + intégrations) ; « open source gratuit » = licence gratuite, exploitation non ; **prévoir la sortie et l'export ouvert**.

**Traduction DIAVICIN :** périmètre par lots utilisables, pas de big-bang ; formation et référents ; coût d'exploitation affiché ; export/sortie dès le jour 1 ; éviter toute fonction cœur derrière un paywall.

---

## 10. Ce que dit la littérature scientifique

- Revue systématique (2024, 64 études, surtout PME) : facteurs de succès = soutien de la direction, implication des utilisateurs, objectifs clairs, gestion du changement, préparation organisationnelle, alignement stratégique ; échecs = formation insuffisante (35 % des études), manque de préparation (28 %), mauvaise gestion du changement (22 %). *Préprint/SSRN, non relu par les pairs dans la version consultée — à pondérer.*
- Revue systématique ERP grandes entreprises (Journal of Enterprise Information Management, 2017 ; littérature 1989-2014) : top 3 des facteurs critiques = soutien de la direction, bonne équipe projet, bonne communication.
- Revue systématique Cloud ERP PME (IJITM, 2024, cadre TOE/PRISMA) : compatibilité avec les besoins de l'organisation, sécurité des données, engagement de la direction.
- Revue TAM ERP petites entreprises (Enfoque UTE, 2023 ; 341 articles, 53 retenus, PRISMA) : réduire l'anxiété informatique par formation, documentation, conditions facilitantes, influence sociale.
- Revue globale 2025 (13 articles 2022-2025) : symétrie succès/échec — l'absence d'un facteur de succès (leadership, formation, alignement processus, préparation technologique) devient facteur d'échec.

**Traduction DIAVICIN :** sponsor direction identifié, référents par poste associés dès la conception, formation intégrée à chaque lot, processus métier clarifiés avant paramétrage, sécurité des données comme critère de choix (pas un ajout tardif).

---

## 11. Risques et anti-patterns

| Anti-pattern | Pourquoi c'est dangereux ici | Parade |
|---|---|---|
| Forker un ERP GPL/AGPL et le fermer | Contamination de licence, dette de migration | Développement propre, patterns seulement |
| Coder en dur TVA/CNSS/IR/SMIG | Lois de finances annuelles | Paramètres datés + jeux de tests par année |
| Comptabilité « à côté » (Excel parallèle) | Deux vérités, marge programme fausse | Posting automatique depuis les documents |
| Grille des lots sans verrou | Double vente/réservation | Contrainte transactionnelle + blocage expirant |
| Tenant passé en paramètre | Fuite inter-sociétés | Tenant depuis session + RLS + tests A/B |
| Sauvegarde FREE jamais restaurée | Perte totale le jour J | Export externe chiffré + drill de restauration |
| Big-bang tous modules | Échec d'adoption (littérature) | Lots métier, formation, référents |
| Données réelles en démo/test | Loi 09-08, confidentialité | Données fictives/anonymisées, accès restreint |
| PDF/exports synchrones lourds | Quotas FREE, timeouts | Jobs asynchrones, pagination, cache |
| Permissions seulement dans l'UI | BOLA, escalade | Autorisation serveur + tests |

---

## 12. Limites de ce benchmark

1. **Reddit** : pas d'accès direct indexé ce jour ; synthèse via agrégateurs tiers (biais de sélection/sentiment possibles). À compléter par lecture directe des fils avant décision produit.
2. **Comparatifs 2026** : sources secondaires, parfois affiliées ; licences/versions/stars à revérifier dans les dépôts officiels (GitHub) au moment de décider.
3. **Projets jeunes** (Parcelis, zite, BrokerOS) : maturité et pérennité non prouvées ; README promotionnels.
4. **Maroc** : guides de cabinets/éditeurs, pas les textes officiels ; VEFA/TVA/paie/CNDP à valider par expert-comptable, notaire et conseil juridique ; réformes récentes citées par certains guides (ex. acte authentique VEFA) à confirmer au Bulletin officiel.
5. **FREE** : quotas des plateformes évoluent ; vérifier les pages officielles avant architecture définitive.
6. Aucun test d'installation des ERP cités n'a été réalisé dans cette recherche documentaire ; les jugements d'UX/performance sont ceux des sources.

---

## 13. Sources (consultées le 28 décembre 2026)

### ERP open source et licences
- DeployOpen, « Odoo vs ERPNext vs Dolibarr » (licences LGPL-3.0/GPL-3.0, stacks, fenêtres de support) : https://deployopen.com/comparisons/erp/dolibarr/odoo-vs-erpnext-vs-dolibarr
- Legends of the Rise, « Best Open Source ERP (2026) », vérifié sur GitHub/licences en juillet 2026 : https://www.legendsoftherise.com/open-source/best-open-source-erp/
- MobileFirstHQ, « Open Source ERP (2026): 8 Systems Compared », licences vérifiées dans les dépôts le 30/11/2026 : https://www.mobilefirsthq.com/insights/open-source-erp.html
- Kurums, « Free Open-Source ERP (2026) », vérifié le 24/10/2026 : https://kurums.com/free-open-source-erp/
- OpenOrchstr, « Odoo vs ERPNext vs Dolibarr: Choosing an Open-Source ERP for a Small Business » : https://openorchstr.com/blog/odoo-vs-erpnext-vs-dolibarr
- Anexum, « Open Source ERP Compared: The 7 Systems That Matter in 2026 » : https://anexum.eu/en/blog/open-source-erp-vergleich/
- Flectic, « What Is Open-Source ERP? Licensing, Costs & Trade-offs » : https://flectic.com/learn/open-source-erp
- Guide licences (MIT/Apache/GPL/AGPL/LGPL/MPL, SPDX 3.29.0 du 16/09/2026, vérifié le 12/12/2026) : https://fractionallegalteam.com/guides/open-source-licenses
- Conformité licences open source SaaS (OSI, SPDX) : https://therevenuethesis.com/legal/open-source-license-compliance

### Immobilier / locatif / chantier
- REMSFAL backend (GitHub) : https://github.com/remsfal/remsfal-backend
- Parcelis (GitHub, AGPL-3.0, non production-ready) : https://github.com/parcelis/parcelis
- zite/property-management (GitHub, MIT) : https://github.com/zite/property-management
- BrokerOS, comparatif CRM/ERP immobiliers open source 2026 (source éditeur) : https://www.trybrokeros.com/blog/best-open-source-real-estate-crm-and-erp
- ERP Agile, module Immobilier (checklist fonctionnelle FR) : https://erpagile.com/modules/estate
- Open source construction tools (GitHub, licences/activité vérifiées via API le 21/12/2026) : https://github.com/constructelligence-lab/open-source-construction-tools
- Agenbord, « Construction ERP Software: Modules & How to Choose » (24/12/2026) : https://www.agenbord.co/blog/construction-erp-software
- ProjectPro / Dynamics 365 construction (job costing, situations, retenue, avenants) : https://www.netsmartz.com/products/projectpro/

### Maroc : promotion, fiscalité, paie, données
- NEXORA, « Comptabilité promoteur immobilier Maroc 2026 : VEFA, TVA, stocks » : https://nexora-expertise.ma/articles/comptabilite-promoteur-immobilier-maroc-2026-vefa-tva-stocks-achevement
- M Invest, « Promotion immobilière au Maroc en 2026 » : https://minvest.ma/actualites/promotion-immobiliere-maroc-autorisations-vefa
- ReaConsult, « Fiscalité du promoteur immobilier au Maroc » : https://reaconsult.ma/tendances-et-conseils-en-immobilier/fiscalite-promoteur-immobilier-maroc-is-tva-cycle-projet
- Lembra Conseil, « Comptabilité du promoteur immobilier au Maroc : règles et TVA » : https://lembra-conseil.com/la-comptabilite-et-fiscalite-promotion-immobiliere-maroc/
- Socium, « Paie Maroc 2026 : CNSS, IR… » (à jour au 21/12/2026) : https://socium.link/ressources/articles/paie-maroc
- Chartered Accountant MA, payroll Morocco 2026 (mis à jour 02/12/2026) : https://www.chartered-accountant.ma/payroll-management-morocco.html
- Crewaroo, « Gestion de la paie au Maroc » (23/12/2026) : https://crewaroo.com/blog/gestion-de-paie-maroc/
- Loi 09-08 / CNDP pour PME : https://aydi.ma/loi-09-08-protection-donnees-pme-maroc/ et https://isopha.com/en/insights/morocco-law-09-08-personal-data

### Reddit / retours utilisateurs (via agrégateurs)
- TrustMeBro, « Odoo vs ERPNext: what Reddit says » (r/selfhosted, r/hackernews, r/BuyFromEU) : https://www.trustmebro.reviews/vs/odoo-9144c55c-vs-erpnext-b1cb7ab5
- Shortlisted, revue ERPNext 2026 (retours Reddit r/Odoo, r/frappe_framework) : https://shortlisted.tools/products/erpnext
- ReviewGalore, ERPNext 2026 (sentiment Reddit) : https://reviewgalore.com/reviews/erpnext
- Talhaiti, ERP PME 2026 (questions Reddit r/smallbusiness, r/ERP) : https://talhaiti.com/best-erp-software/

### Revues scientifiques / systématiques
- Ndaba et al., revue systématique succès/échecs systèmes d'entreprise (SSRN, 13/12/2024 ; préprint non relu) : https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4996122
- Ali & Miller, ERP implementation in large enterprises — systematic literature review, J. Enterprise Information Management 30(4), 2017 : https://www.sciencedirect.com/org/science/article/abs/pii/S1741039817000432
- Barbieri et al., Critical Success Factors for Cloud ERP in SMEs, IJITM 21(02), 2024 : https://ideas.repec.Org/a/wsi/ijitmx/v21y2024i02ns0219877024300039.html
- TAM ERP petites entreprises, Enfoque UTE 14(1), 2023 : https://www.redalyc.org/journal/5722/572273150004/html/

### Architecture / sécurité
- OWASP WSTG, Tenant Isolation : https://wstg.owasp.org/latest/09-Authorization/06-Tenant_Isolation/
- SaaS Security Architecture (tenant depuis session, ASVS, API Top 10) : https://platform.synaptagrid.io/guides/saas-security-architecture
- SaaS Application Security (MFA, autorisation, isolation, sauvegardes) : https://www.saassecurity.io/blog/saas-application-security
- Sensaria, SaaS MVP to production (RLS PostgreSQL, API, idempotence) : https://sensaria.ch/en/services/saas-development/

---

## 14. Décisions à prendre avant développement

1. Périmètre exact de la société : promotion seule, ou aussi locatif/syndic/agence ? (change les modules 8/10)
2. Multi-société / multi-tenant dès le départ ou société unique d'abord ? (impact RLS et modèle)
3. Licence de DIAVICIN et modèle (interne, SaaS, open source) — conditionne les dépendances autorisées.
4. Hébergement FREE choisi et quotas vérifiés ; lieu d'hébergement des données personnelles (loi 09-08).
5. Validation métier des règles VEFA/TVA/paie par expert-comptable/notaire, avec jeux d'exemples chiffrés servant de tests.
6. Langues : français d'abord ; arabe (RTL) et anglais ensuite si besoin confirmé.
