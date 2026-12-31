# ERP-01A — Identité, sessions, MFA et accès serveur
31/12/2026 — Préproduction, données synthétiques uniquement, production NO-GO.

## Corrigé / prouvé par tests locaux
- Identités configurées normalisées, doublons refusés, rôles propres au registre, hash scrypt strict, secret de session >= 32 octets. Les tests utilisent des valeurs aléatoires éphémères.
- Session HMAC v2 avec expiration stricte 8 h, date d'émission obligatoire, identifiant aléatoire, empreinte HMAC de l'identité actuelle. Retrait du compte, changement de rôle/tenant/mot de passe et révocation globale invalident le jeton. Les sessions précédentes deviennent invalides. Cookie malformé/double et jeton suffixé refusés.
- Login admin : code TOTP obligatoire, secret Base32 valide requis ; vérification négative, positive et rejeu local testés avec un secret fictif généré à l'exécution. UI : champ MFA sans stockage. Aucune inscription réelle, aucun code de secours activé.
- Limiteur local borné de tentatives par identité, cookie Secure/HttpOnly/SameSite Strict, refus origine croisée sur mutations, logout POST exclusivement. Les comptes inconnus passent aussi par scrypt. Ni le limiteur ni l'anti-rejeu local ne constituent une preuve distribuée ; logout efface le cookie, ne révoque pas individuellement le jeton côté serveur.
- ABAC refuse un tenant ou société non prouvés lorsqu'une ressource les exige ; garde de route sur records ; méthodes non supportées rejetées ; aucune transition ne retourne un faux succès à partir d'un objet fourni par le client.
- Tests ciblés : tests/erp01-access.test.js + auth, mfa, sessionmfa237, sessionsecuritycdc167, routeguard239, abac235, audit125. Tests historiques adaptés à la sécurité renforcée, pas de secrets réels.

## Préparé, non prouvé / reste P0
- Compte réel, appariement UUID utilisateur/tenant avec base, MFA téléphone, récupération et révocation individuelle durable, durée d'inactivité, journal des connexions, limiteur et anti-rejeu distribués, vérification des appareils, preuve HTTP Preview. Les variables de configuration ne valent pas une preuve.
- Paramètres d'identité DB : DIAVICIN_COMPANY_ID, DIAVICIN_ADMIN_USER_ID, ou champs companyId/userId dans DIAVICIN_USERS_JSON. Secret TOTP et secret de session exclusivement dans env chiffrées ; compte administratif sans MFA ne peut pas se connecter.
- L'interface locale reste une démonstration ; la persistance serveur, la protection RLS et l'anti-double vente transactionnel relèvent du lot ERP-01B. Aucun branchement cloud ni déploiement Vercel : Preview en attente de Yassine ; Postman arrêté.
