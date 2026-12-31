# ERP-01C — Posting CGNC, GED et portes P0
31/12/2026 — Préproduction, aucune donnée réelle. Références : docs/ERP-01A-acces.md, docs/ERP-01B-persistance.md.

## Corrections 
- Posting CGNC : refus d'une période inconnue/fermée, compte absent, montant hors précision, ligne à deux sens ou nulle, déséquilibre et même créateur/approbateur. Contrat préparé uniquement depuis source autoritative validée, version, période et comptes actifs/imputables du même tenant, acteur habilité. Clé de pièce stable quel que soit le montant ; aucune écriture comptable. Le test du plan est local, pas une preuve juridique de conformité CGNC. Restent référentiels/plan de comptes marocain validés, numérotation journal, contrôles fiscaux, clôture, immutabilité/annulation par contrepassation, unicité durable, approval serveur et preuve transactionnelle ; aucun posting n'est activé.
- GED : nom/format/taille entière/hash déclarés contrôlés ; plan d'intent non signé, UUID tenant, ressource aléatoire, type authenticated et overwrite false, preset signé requis. Signature publique précédemment émise sur folder/timestamp sans preuve des octets : désactivée même avec clés. Refus 503 jusqu'à contrôle preset, intent durable, authentification livraison, validation octets/format MIME/sha256 côté serveur, scan antivirus/quarantaine, rapprochement document, preuve OCR/relecture humaine. Aucun upload ou secret exposé.
- Registre api/gates.js : 13 portes distinctes toutes ouvertes ; localProven signifie test de règle/code local (ou simulation), jamais preuve de service branché. Présence d'une variable ne rend aucune porte OK. api/_lib/p0-readiness.js : compte des configurations distinct du compteur ready, zéro preuve runtime, jamais GO. GET seul pour health/gates.
- Tests ciblés erp01-p0, postingcgnc241, cloudinaryged238, p0readiness246, gates, audit125, integrations. Des tests de régression couvrent les refus et la non-émission de signature même avec configuration fictive.

## Registre P0
| Porte | Prouvé localement | Préparé, non prouvé / dépendance exacte |
|---|---|---|
| Identité RBAC/ABAC | Règles, token et refus | Connexion compte Preview, appariement DB, rôles métier |
| Base records | Contrat transaction/client simulé | Pilote pg installé + lockfile, migration, lecture/écriture et redémarrage, intégration UI |
| RLS tenant | SQL et vérification simulateur | Base isolée, compte restreint, tests A/B, sans contexte, droits hérités |
| Sessions | Expiration, changement rôle, révocation globale, cookie | Révocation par jeton/appareil, idle, rate limit et anti-rejeu distribués |
| MFA | TOTP synthétique et refus non configuré | Enrôlement sur téléphone de Yassine, codes secours/récupération avec stockage durable |
| Anti-double vente | Contrainte/rollback simulés | Deux transactions réelles, un commit ; référentiel canonique et conversion VEFA |
| Audit | Chaîne/altération/rollback simulés | Immutabilité droits effectifs, ancrage externe et journal de connexion |
| Posting CGNC | Équilibre et contrat d'approbation | Référentiels validés, journal et vrai posting humain, jamais IA automatique |
| Cloudinary GED | Plan intent et refus signature | Compte FREE, preset signé, livraison authentifiée, contrôle octets/scan, OCR avec validation |
| Sauvegarde | Non prouvé dans ERP-01 | Sauvegarde fraîche, restauration isolée et RPO/RTO |
| GitHub privé | Dépôt public connu | Décision Yassine visibilité/renommage ; aucune redistribution privée |
| Recette | Tests logiciels UX-P1 | Preview réelle et recette desktop/mobile personnelle |
| FREE/exploitation | Contrainte budgétaire conservée | Conditions d'utilisation commerciales et quotas des services à arbitrer ; pas d'upgrade |

## Actions restantes (saisie sécurisée uniquement)
1. Connexion Vercel : écran « Log in to Vercel » effectivement rencontré lors d'UX-P1. Créer une Preview seulement, sans promotion Production. Aucune saisie personnelle ici.
2. Choisir une base Neon OU Supabase FREE exclusivement dédiée aux tests fictifs. Création rôle diavicin_app et compte de migration séparé : mots de passe hors dépôt. Vercel projet DIAVICIN > Settings > Environment Variables (Preview uniquement) : DATABASE_URL (rôle restreint), DIAVICIN_COMPANY_ID, DIAVICIN_ADMIN_USER_ID, DIAVICIN_ADMIN_EMAIL, DIAVICIN_ADMIN_PASSWORD_HASH, DIAVICIN_SESSION_SECRET, DIAVICIN_ADMIN_TOTP_SECRET. Activer DIAVICIN_DB_PREVIEW_ENABLED=1 seulement après préconditions et arbitrage de cible. Ne pas communiquer les valeurs dans le chat.
3. Enrôlement TOTP personnel et codes de secours en sécurité ; ne pas demander de code sur le chat. Workflow durable de récupération reste à implémenter.
4. Cloudinary Console > compte/settings puis Upload Presets (écrans à vérifier lors de l'accès) : compte FREE et preset signé avec restrictions, accès authentifié, sans abonnement. Variables Vercel Preview CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_UPLOAD_PRESET. Signature reste désactivée jusqu'aux preuves techniques.
5. Décision personnelle GitHub privé/renommage et conditions FREE compatibles avec usage. Production NO-GO jusqu'à toutes preuves P0 et approbation Yassine. Aucun secret, aucune migration, aucune donnée réelle, aucun déploiement, aucun transfert de code DIAVIFIN, Postman arrêté.

Références : https://cloudinary.com/documentation/upload_presets ; https://cloudinary.com/documentation/developer_onboarding_faq_credits ; https://cloudinary.com/pricing.
