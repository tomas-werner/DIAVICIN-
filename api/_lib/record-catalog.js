// Catalogue public DIAVICIN, synchronisation vérifiée avec public/catalog.js.
export const RECORD_FORMS={
  "direction": [
    "Tableau de bord direction",
    "Objectifs & KPI",
    "Décisions & comités",
    "Risques & conformité",
    "Reporting consolidé"
  ],
  "foncier": [
    "Prospection foncière",
    "Études de faisabilité",
    "Acquisition terrain",
    "Titres fonciers",
    "Permis & autorisations",
    "Partenariats"
  ],
  "projets": [
    "Programmes",
    "Phases & planning",
    "Budget projet",
    "Avancement",
    "Réunions & PV",
    "Clôture projet"
  ],
  "stock": [
    "Résidences & bâtiments",
    "Lots / unités",
    "Disponibilités",
    "Prix & grilles",
    "Options & réservations",
    "Vitrine commerciale"
  ],
  "crm": [
    "Prospects",
    "Clients / acquéreurs",
    "Rendez-vous & visites",
    "Devis & offres",
    "Réservations",
    "Réclamations"
  ],
  "ventes": [
    "Contrats de réservation",
    "VEFA & jalons",
    "Appels de fonds",
    "Avenants",
    "Désistements",
    "Livraisons"
  ],
  "actes": [
    "Dossiers notariés",
    "Actes de vente",
    "Contrats fournisseurs",
    "Contentieux",
    "Assurances",
    "Conformité CNDP"
  ],
  "chantier": [
    "Ordres de service",
    "Situations travaux",
    "Attachements",
    "Réceptions",
    "Réserves & levées",
    "Journal de chantier"
  ],
  "achats": [
    "Demandes d'achat",
    "Appels d'offres",
    "Commandes",
    "Fournisseurs",
    "Réceptions",
    "Évaluation fournisseurs"
  ],
  "stocks": [
    "Articles",
    "Entrées / sorties",
    "Inventaires",
    "Transferts",
    "Alertes stock",
    "Outillage"
  ],
  "finance": [
    "Budgets",
    "Prévisions trésorerie",
    "Encaissements",
    "Décaissements",
    "Séquestres",
    "Financements & crédits"
  ],
  "compta": [
    "Plan comptable",
    "Écritures",
    "Journaux",
    "Lettrage",
    "Clôture",
    "États de synthèse"
  ],
  "fiscal": [
    "TVA",
    "IS / IR",
    "Taxes locales",
    "Déclarations",
    "Contrôles fiscaux",
    "Échéancier fiscal"
  ],
  "banque": [
    "Comptes bancaires",
    "Relevés",
    "Rapprochements",
    "Chèques & effets",
    "Virements",
    "Garanties bancaires"
  ],
  "rh": [
    "Employés",
    "Recrutement",
    "Contrats",
    "Congés & absences",
    "Évaluations",
    "Formation"
  ],
  "paie": [
    "Éléments de paie",
    "Bulletins",
    "CNSS / AMO",
    "Congés payés",
    "Avances personnel",
    "Déclarations sociales"
  ],
  "locatif": [
    "Baux",
    "Locataires",
    "Loyers & charges",
    "État des lieux",
    "Impayés",
    "Renouvellements"
  ],
  "syndic": [
    "Copropriétaires",
    "Budgets syndic",
    "Appels de charges",
    "Assemblées générales",
    "Travaux copropriété",
    "Incidents"
  ],
  "sav": [
    "Tickets SAV",
    "Interventions",
    "Garanties",
    "Contrats maintenance",
    "Pièces détachées",
    "Satisfaction client"
  ],
  "qualite": [
    "Contrôles qualité",
    "Non-conformités",
    "Audits",
    "Accidents & incidents",
    "Permis de travail",
    "Environnement"
  ],
  "ged": [
    "Documents",
    "Scan OCR",
    "Validation OCR",
    "Classement GED",
    "Versions",
    "Signatures"
  ],
  "bi": [
    "Ratios financiers",
    "Analyse des postes",
    "Budgets vs réel",
    "Rentabilité projet",
    "Trésorerie 13 semaines",
    "Exports"
  ],
  "admin": [
    "Utilisateurs",
    "Rôles & permissions",
    "Sociétés / dossiers",
    "Paramètres",
    "Journal d'audit",
    "Sauvegardes"
  ],
  "referentiels": [
    "Tiers",
    "Sociétés & établissements",
    "Articles & services",
    "Taxes & devises",
    "Banques",
    "Unités & nomenclatures"
  ],
  "workflow": [
    "Boîte d'approbation",
    "Circuits de validation",
    "Délégations",
    "Relances",
    "Notifications",
    "Exceptions"
  ],
  "portails": [
    "Portail acquéreur",
    "Portail locataire",
    "Portail copropriétaire",
    "Portail fournisseur",
    "Consentements",
    "Demandes externes"
  ],
  "saas": [
    "Tenants",
    "Plans & licences",
    "Abonnements",
    "Support",
    "Consommation",
    "Supervision"
  ],
  "immo-actifs": [
    "Actifs",
    "Amortissements",
    "Inventaire physique",
    "Cessions",
    "Assurances actifs",
    "Maintenance patrimoine"
  ],
  "controle": [
    "Centres de coût",
    "Budgets analytiques",
    "Écarts",
    "Rentabilité programme",
    "KPI 192",
    "Scénarios"
  ]
};
export const knownForm=(module,form)=>Object.hasOwn(RECORD_FORMS,module)&&RECORD_FORMS[module].includes(form);
