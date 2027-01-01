# INT-REC03 — Intégration cumulative et recette locale
01/01/2027. NO-GO production ; 0/13 P0 fermées.
- Les 20 migrations SQL appliquées dans leur ordre cumulatif à une PGlite vierge : 44 tables avec RLS et FORCE RLS, rôle diavicin_app sans superuser ni BYPASSRLS. Aucun service PostgreSQL distant modifié. Test reproductible : node tests/int-rec03-cumulative.test.js.
- La suite complète INT-REC03 a passé 302 suites et contrôle KPI (code de sortie 0), dont le test cumulatif.
- Chromium local, largeurs 320/390/1440, 29 modules et 10 groupes, aucun dépassement horizontal, dialogues et page sans violation axe WCAG A/AA détectée dans les états échantillonnés ; API simulée. Cela ne remplace ni recette authentifiée distante ni audit exhaustif.
- Vercel Preview READY contrôlée : 7f2c0d5e08bc (antérieure aux nouveaux lots). Pas de tentative de contournement des permissions de déploiement.
- Inventaire 288 : 119 génériques préparés, 54 spécialisés partiels (0 non raccordés, 0 habilitations seules), 115 historiques en brouillon à qualifier. Aucun raccordement en code ne vaut validation métier.
- Neon preuve-migrations : permission de mutation refusée, aucune des six migrations nouvelles distante ; autorisation explicite de la branche exacte requise, puis recette séparée. Les 44 tables sont la preuve locale uniquement.
- P0 identité, base, RLS, sessions, MFA, anti-double vente, audit, posting, GED, sauvegarde, dépôt privé, recette et FREE/exploitation : toutes ouvertes. Le registre des portes ne doit pas être forcé.

- RH Employés et GED classement : sur les trois tailles, navigation clavier, API fictive, purge session et aucune violation axe échantillonnée ; script tools/int-rec03-browser.py.
