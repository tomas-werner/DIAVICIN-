// DIAVICIN lot 149 — migration dry-run/réversibilité CDC préparée, rien migré.
(function(){
const ROWS=[
["1. Audit","Schémas pilote 19 / normalisé 162 / ORO 15, matrice table par table","Inventaire signé, écarts listés","Bloquant si source de vérité non décidée"],
["2. Mapping","Transformations, relations FK, rejets motivés, dictionnaire KPI/formulaires","Mapping versionné relu","Bloquant si champ sans règle"],
["3. Sauvegarde","Sauvegarde vérifiée puis restauration isolée préalable","Empreinte et restauration prouvées","Bloquant si restauration non prouvée"],
["4. Dry-run","Comptages, sommes centimes, relations, pièces, empreintes, échantillons","Rapport écarts accepté humainement","Bloquant si écart inexpliqué"],
["5. Bascule","Fenêtre, gel écritures, migration, contrôles tenant A/B et RLS","Checklist signée métier + technique","Rollback si contrôle critique échoue"],
["6. Réconciliation","Enregistrements, soldes, relations, documents, KPI et audit","Acceptation signée, signés à collecter","Bloquant si solde/relation différent"],
["7. Réversibilité","Export données/documents/dictionnaire/API, clés et procédure retour","Test retour documenté","Bloquant si export incomplet"]];
function build(){return{etapes:ROWS.length,bloquants:ROWS.filter(r=>r[3].startsWith('Bloquant')).length,migresProuves:0,migrationsLancees:0,signes:0,rows:ROWS.map(r=>({etape:r[0],travaux:r[1],preuve:r[2],porte:r[3]})),mention:"Plan de migration préparé seulement : aucune migration lancée, migrés prouvés = 0, décision source de vérité et preuves Neon/RLS encore requises."}}
const api={ROWS,build};if(typeof window!=="undefined")window.DIAVICIN_MIGRATIONPLAN=api;if(typeof module!=="undefined")module.exports=api;})();
