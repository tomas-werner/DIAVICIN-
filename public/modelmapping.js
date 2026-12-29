// DIAVICIN lot 116 — cartographie modèles SQL et source de vérité unique (CDC §6.5).
(function(){
const WAVES=["1 référentiels/tiers/sociétés","2 foncier/programmes/lots","3 CRM/réservations/VEFA/actes","4 chantier/achats/stocks","5 finance/comptabilité/fiscalité/banque","6 RH/paie/locatif/syndic/SAV","7 GED/workflows/portails/BI"];
const RULES=["un seul modèle source de vérité par entité, jamais deux écritures concurrentes",
 "pilote 19 = preuve de parcours, pas modèle cible","normalisé 162 = cible CDC à migrer par vagues prouvées",
 "ORO 15 = module immobilier à fusionner dans le normalisé, pas base parallèle durable",
 "aucune vague déclarée migrée sans FK/RLS tenant A/B + sauvegarde restaurée prouvés"];
function build(){return{vagues:WAVES.length,regles:RULES.length,migresProuves:0,auto:0,
 mention:"Cartographie et ordre de migration listés, décision source de vérité et migration physique Neon restent à prouver (migrés prouvés = 0). Production NO-GO."};}
const api={WAVES,RULES,build};
if(typeof window!=="undefined")window.DIAVICIN_MODELMAPPING=api;if(typeof module!=="undefined")module.exports=api;})();
