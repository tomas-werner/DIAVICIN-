# INT-09C — Circuits et délégations préparés

Deux registres PostgreSQL propres : propositions de circuits versionnées et propositions de délégations datées/plafonnées, membres du même tenant, auto-délégation et approbation par acteur concerné refusées. La clé de version empêche le remplacement des deux sujets d'une délégation ; une nouvelle paire nécessite un autre identifiant. Les agrégats sélectionnent la version la plus récente, excluent les formulaires génériques inconnus et limitent la délégation aux deux sujets sous RLS. Aucun identifiant d'acteur, plafond ou droit réel exposé. Le statut d'une proposition ne déclenche aucune mutation ni permission.
Tests PGlite : RLS tenant/sujet, révocation dernière version, refus auto-délégation/changement de sujet, lecture sans contexte vide et colonne identité refusée. Migration additive appliquée sur les branches Neon preuve-migrations et recette vide : 11 instructions réussies, 28 tables FORCE RLS sur chacune. Le parcours métier réel et l'application effective des délégations, avec séparation des tâches et plafond, restent à implémenter et valider.
Matrice : 22 consultations partielles, 4 habilitations seules, 28 non raccordés. Aucune preuve métier complète, aucun flag activé, 13 P0 ouvertes.

## Restant explicite, sans assimilation de modèles

| Famille / 28 écrans non raccordés | Pré-requis de raccordement |
|---|---|
| Admin (2) : Paramètres, Sauvegardes | Registre typé des paramètres non secrets ; manifeste indépendant de sauvegarde/restauration, sans suppression. |
| SaaS (6) : Tenants, Plans & licences, Abonnements, Support, Consommation, Supervision | Contrats du produit SaaS distincts du Business, séparation opérateur/tenant, plans sans facturation réelle, métriques et support fictifs. |
| Portails (6) : acquéreur, locataire, copropriétaire, fournisseur, Consentements, Demandes externes | Identité externe, preuve de relation avec le dossier/bien, filtrage par objet, consentement versionné et demande fictive ; ne jamais utiliser les droits Business comme repli. |
| Workflow (2) : Relances, Notifications | Outbox sans émission réelle, échéances et idempotence, préférences et consentement. |
| Référentiels (2) : Sociétés & établissements, Banques | Établissements rattachés au tenant et compte bancaire fictif masqué ; validation métier distincte. |
| RH (4) : Recrutement, Contrats, Évaluations, Formation | Modèle salarié/candidat et habilitations par dossier, confidentialité et provenance. |
| Paie (4) : CNSS / AMO, Congés payés, Avances personnel, Déclarations sociales | Politique experte datée, dossier salarié et paie versionnée, aucun calcul ou déclaration officielle automatique. |
| GED (2) : Classement GED, Signatures | Taxonomie versionnée, versions et droits documentaires, preuve de signature sans simulation d'une vraie signature. |

Les 22 consultations et les 4 habilitations restent elles aussi incomplètes ; les tests locaux ne sont pas une validation métier. Cette liste n'est pas une preuve d'impossibilité technique : les modèles, routes et tests de ces 28 écrans sont encore à développer.
