# INT-SEC-02 — Bornes fournisseur et prévalidation

Cloudinary : relevé du connecteur 01/01/2027, plan Free, 0/25 crédits au relevé ; maximum image et raw 10 485 760 octets. Limite GED ajustée à 10 Mio. Aucun upload ni signature réelle, aucune option payante, aucune donnée réelle. Le connecteur ne constitue pas une preuve d'accès signé depuis DIAVICIN.
MFA : secret Base32 canonique, 160 bits minimum, contrôle de paramètres et fenêtre bornée ; tests sur valeurs exclusivement fictives, test RFC et login local. Enrôlement et révocation distribuée restent à réaliser.
CGNC : revue de posting refuse une version source nulle ou négative et les références comptables ambiguës pour le tenant. Aucun taux/compte certifié, aucune écriture métier autorisée.
Preview : dernier déploiement READY vérifié au commit 7f2c0d5e08bc. Le ciblage explicite Preview avait été refusé par l'API ; pas de contournement par omission, staging, production, ou reliaison automatique. Yassine doit fournir la connexion PostgreSQL restreinte via les variables sensibles de l'environnement Preview, et déclencher/confirmer un déploiement exclusivement Preview dans Vercel.
Les 13 portes restent ouvertes. Production NO-GO.
