# ERP-07 — RH/paie : conserver DIAVICIN et préparer confidentialité
31/12/2026 — Pas de donnée réelle, bulletin, déclaration, paiement ni écriture.

Existant audité :
| Fonction | Preuve publique | Limite |
|---|---|---|
| RH effectif/contrats/recrutement/formation | public/hr.js ; public/hrdossier.js ; tests/hr.test.js ; tests/hrdossier.test.js | Vues locales, pas de dossier salarié durable |
| Congés/absences | public/leaves.js ; tests/leaves.test.js | Calendrier local simplifié |
| Simulation paie | public/payroll.js ; tests/payroll.test.js | Paramètres saisis, aucune preuve de barème légal |
| Préparation bulletin | public/payrollprep.js ; tests/payrollprep117.test.js | Montants saisis, pas de validation ni comptabilisation |
| Route spécialisée | api/_lib/record-contract.js ; api/_lib/record-store.js | RH/paie refusées par CRUD générique et listes SQL |
| Identité | api/_lib/auth.js | 4 rôles génériques ; pas de rôles RH métiers autoritatifs |

`api/_lib/hr-confidential-contract.js` ajoute une habilitation spécialisée approuvée, tenant/utilisateur/périmètre employé/date/action ; un rôle admin générique sans habilitation est refusé. Séparation consultation, revue congé, préparation/validation paie, export, agrégats. Aucune route nouvelle ; aucun résultat individuel d'agrégat implémenté.
- Rapprochement bulletin en centimes : contrat, période, employé/versions, politique marocaine datée explicitement fournie et validée avec preuve experte, codes de composants complets, preuves calculs, brut−retenues=net, coût employeur, validation indépendante. Les montants des composants sont apportés et approuvés, pas calculés à partir d'un barème inventé. Pas de bulletin négatif, de régularisation rétroactive ou de fractionnement de mois.
- Congé : politique/calendrier expressément approuvés, jours ouvrés paramétrés, jours fériés fournis, solde versionné, doublons/chevauchement et séparation humaine.
- Tests fictifs `tests/erp07-hr.test.js`, maintien du blocage CRUD.

Décisions requises pour suite réelle : Yassine désigne responsables RH/paie et DAF, donne politique des habilitations et séparation des tâches, fait valider par expert les règles datées (CNSS/AMO/IR, bases, plafonds, contrats/temps/absences, paramètres comptables) ; aucune donnée personnelle dans chat/dépôt. DB privée tenant/RLS avec droits par employé, journal de consultation et export, rétention/conservation, preuve sur seuls salariés fictifs, recette et consentement conditions locales. Conserver DIAVICIN ; aucun nouveau code DIAVIFIN transféré.
