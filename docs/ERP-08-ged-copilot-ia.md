# ERP-08B/C — GED/OCR et Muse/Copilot
01/01/2027 — Lot borné après COL-02. Aucun fournisseur activé ni appel IA, pas de donnée réelle.

## Audit ciblé
- GED existante : public/gedassets.js, public/docregistry.js, public/ocrmulticdc.js, public/aigovernancecdc.js ; agrégats, vues et contrôles locaux mais pas de preuve documentaire durable.
- api/_lib/cloudinary-policy.js prépare l'intent ; api/cloudinary/sign.js refuse encore l'émission de signature (503) faute de quarantaine prouvée. Maintien de ce refus.
- Contrat GED : api/_lib/ged-review-contract.js. Habilitation approuvée par document, tenant/utilisateur/action/date, séparation des tâches, version précédente et empreinte, octets réels du buffer fictif, reconnaissance d'en-tête MIME, taille, livraison authentifiée concordante, résultat de scan et références d'évidence. OCR : nombre et ordre de pages, doublons, empreintes, version, confiance finie, revue champs critiques et basse confiance, masquage, autre acteur. Aucun fichier libéré.
- Contrat Copilot : api/_lib/copilot-review-contract.js. Désactivé sans politique FREE explicite ; corpus synthétique, documents approuvés et habilités, version + empreinte, passages bornés et hachés, aucun outil d'action. Réponse structurée en propositions avec citations vérifiables ou abstention. Vérifier la citation n'établit pas la vérité de l'affirmation. La décision reste humaine.
- Données d'entrée des contrats : à charger et valider côté serveur, pas depuis req.body. Les booléens de preuve synthétique ne valent pas authentification fournisseur, scan réel ou garantie de confidentialité. Aucune route supplémentaire ni connexion du front ; le fonctionnement ERP sans IA reste inchangé.

## Recette
Tests fictifs : droits absents/admin sans grant, tenant différent, document réel refusé, octets modifiés, version incohérente, scan infecté, pages dupliquées/manquantes, confiance NaN, revue basse confiance absente, IA désactivée, passage modifié/hors tenant, citation absente, tentative de posting. Suite 265/265 + contrôle KPI.

## Restant
Cloudinary FREE/preset, vérification type intégrale (en-tête seulement ici), analyse antivirus réelle, intent/versions/quarantaine et audit transactionnels, rétention/restauration, OCR multipage réel, intégration UI/DB. Muse : politique et budget fournisseur vérifiés, modèle/version, évaluation fictive distincte pertinence du contexte/fidélité/pertinence réponse, revue injection, permissions et journal ; aucun modèle facturable ni outil mutation. Voir COL-02 pour les sources et quotas. 13 portes ouvertes, Production NO-GO. Postman arrêté.

## INT-08A — Consultation des métadonnées GED
Documents et Validation OCR : agrégats de rattachement et états OCR enregistrés, sans identifiants/document/contenu/bouton de validation. Migration SELECT par colonnes, flag dédié inactif, aucun appel Cloudinary ou IA. Preuve de fichier, version, scan, extraction et validation humaine toujours distincte et ND.
