# DIAVICIN — critères de production

Production réelle seulement si : authentification et rôles prouvés, isolation société/RLS testée tenant A/B, sauvegarde restaurée, audit, MFA admin, secrets env chiffrés, tests automatisés verts, recette mobile/accessibilité, journalisation/alertes, procédure incident, données importées par le propriétaire après vérification. Tant qu'une porte P0 est ouverte : pré-production sans données, SSO Vercel tous déploiements, `production_authorized:false`.
