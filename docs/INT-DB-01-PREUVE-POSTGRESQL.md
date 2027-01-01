# INT-DB-01 — PostgreSQL 17 réel, recette FREE
01/01/2027. Aucun secret, données strictement fictives, production NO-GO.

## Cible et reproductibilité
Projet Neon dédié DIAVICIN-recette (FREE, Europe, PostgreSQL 17). Branche preuve-migrations isolée ; branche preuve-restauration distincte ; aucun changement dans les projets DIAVIFIN/ORO existants. Le connecteur SQL permet les preuves sans exposer de chaîne de connexion. Branche recette séparée, sans fixtures métier.
Ordre des scripts : schema, rls-force-proof, erp01b-preview, erp01d-preview-update, erp02a-journal-preview, erp05a-immobilier-preview, int02a-finance-read-preview, int03a-master-preview, int04a-immobilier-read-preview, int05a-kpi-bindings-preview, int06a-hr-access-preview, int08a-ged-read-preview. Les 12 ont été exécutés sur la branche de preuve. Les anciennes mentions NON EXÉCUTÉ signifient désormais non exécuté en production ; la preuve de recette reste distincte.
Correction de compatibilité PostgreSQL managé : ALTER ROLE NOSUPERUSER exige un superutilisateur. Création du rôle applicatif non privilégié si absent ; audit bloquant des attributs et adhésions si déjà présent, sans rétrogradation implicite. Sur la seule branche de preuve, droit SET ROLE explicite du propriétaire de migration vers le rôle restreint pour simuler les requêtes. Aucun privilège remontant au propriétaire accordé à l'application.

## Résultats distants
| Contrôle | Résultat |
|---|---|
| 12 scripts | 12/12 appliqués dans l'ordre sur preuve-migrations |
| Rôle diavicin_app | nosuperuser, nocreatedb, nocreaterole, nobypassrls, noreplication |
| RLS FORCE actif sous rôle applicatif | 25 tables |
| Contexte absent | 0 fiche accessible |
| Tenant A / B | 3 fiches A / 1 fiche B, aucune fuite, écritures croisées rejetées |
| Audit/ledger | droits de mutation absents pour le rôle applicatif |
| Revendication d'un lot | deux transactions soumises concurremment : 1 succès, 1 SQLSTATE 23505, 1 revendication |
| Restauration point-in-time | point 01/01/2027 09:21:11.956 UTC : source après modification 6 fiches, branche restaurée 5 fiches, 1 revendication et 25 tables FORCE RLS ; fiche ajoutée après le point absente de la restauration |

## P0 — preuve partielle, aucune porte fermée
- base : migrations distantes probantes ; lien Preview, CRUD via API/runtime et redémarrage non prouvés.
- rls : isolation SQL A/B, rôle et FORCE probants sur branche isolée ; authentification réelle du rôle applicatif depuis Preview non prouvée.
- anti_double_vente : concurrence de contrainte prouvée ; parcours canonique réservation→VEFA et API non prouvés.
- audit et posting : droits non mutables prouvés ; chaîne, ancrage, rollback complet, approbations et écritures métier réelles à tester.
- backup : récupération de branche prouvée ; export indépendant chiffré, restauration par dump et mesure RPO/RTO restent.
- FREE : plan confirmé, aucun passage payant ; autres fournisseurs et conditions restantes.
Aucune bascule ou activation de flags ; les 13 P0 restent ouvertes.

Branche recette : 12/12 migrations également appliquées, vérifiée à 25/25 tables FORCE RLS, 0 société et 0 fiche. Aucun flag Preview activé. Suite locale 289/289 + contrôle KPI réussie.
