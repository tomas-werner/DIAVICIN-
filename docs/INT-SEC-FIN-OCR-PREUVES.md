# INT-SEC-FIN-OCR — preuves ciblées avant recette
01/01/2027. Base Neon preuve-migrations dédiée, données synthétiques exclusivement.

## Sécurité et audit
Le runtime vérifie l'attribut REPLICATION et les adhésions à des rôles privilégiés ; refus si le rôle applicatif est doté de réplication ou si la preuve manque. La chaîne d'audit refuse un numéro suivant hors précision JS.
Transaction SQL (rôle applicatif simulé par SET ROLE) : fiche et événement avec hash calculé par le code existant, commit réussi ; deuxième transaction fiche + événement puis erreur SQL volontaire 22012 : rollback complet. Vérification : 1 fiche conservée, 0 fiche annulée, 1 événement et hash attendu retrouvé. Le rôle applicatif ne dispose pas de mutation audit/ledger. Restant : login réel, MFA personnelle, révocation et limiteur distribués, ancrage externe et appels réels API. Aucun mot de passe ni secret récupéré.

## Ledger CGNC (fixtures non réglementaires)
Sur la branche de preuve, proposition fictive avec acteurs distincts, comptes/journal/période fictifs :
- écriture équilibrée 100/100 centimes : 1 en-tête, 2 lignes ;
- écriture déséquilibrée 100/99 : échec différé au COMMIT SQLSTATE 23514, 0 en-tête et 0 ligne persistés pour cet essai ;
- UPDATE sans changement de valeur sur la ligne fictive : refus journal_immutable, SQLSTATE 42501.
Les preuves concernent les contraintes SQL, pas une conformité CGNC ni un parcours de validation métier ou une écriture réelle. Aucun droit de posting ajouté au rôle applicatif.

## OCR
npm run test:ocr-engine : réussite sur trois entrées synthétiques (image, PDF scanné, PDF texte), référence et TTC correctement identifiés. Les tests de triage/validation humaine et refus d'action automatique restent dans npm test. Pas de transfert Cloudinary, antivirus réel, signature ou approbation de fichier. Pas de modèle payant ni donnée réelle.

Les 13 P0 restent ouvertes ; production NO-GO.
