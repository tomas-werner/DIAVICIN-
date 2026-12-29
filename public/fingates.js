// DIAVICIN lot 220 — patterns finance réécrits et adaptés Maroc/immobilier, aucune copie du pack externe, production NO-GO.
(function(){
const GATES=["conception","hypotheses","modele_integre","usage_decisionnel"];
const ROWS=[
 {element:"1 · Conception",regle:"Périmètre, états, drivers et sorties définis avant calcul",garde:"Constructeur ≠ relecteur",preuve:"Fiche modèle"},
 {element:"2 · Hypothèses",regle:"Sources et hypothèses versionnées approuvées",garde:"Aucun taux CGNC/fiscal inventé",preuve:"Registre"},
 {element:"3 · Modèle intégré",regle:"Résultat, bilan, flux, VEFA et séquestre réconciliés",garde:"Bilan équilibré ≠ qualité prouvée",preuve:"Contrôles indépendants"},
 {element:"4 · Usage décisionnel",regle:"Limites, sensibilités et non-résolus présentés",garde:"Aucune diffusion automatique",preuve:"Approbation distincte"},
 {element:"Anti-plug",regle:"Écart d'équilibrage explicite et nul avant validation",garde:"Plug caché bloquant",preuve:"Journal des écarts"}];
const txt=v=>typeof v==="string"&&v.trim().length>0;
function evaluate(s){s=s||{};const reasons=[];
 if(!GATES.includes(s.gate))reasons.push("porte inconnue");
 if(!txt(s.builder)||!txt(s.reviewer)||!txt(s.approver)||s.builder===s.reviewer||s.builder===s.approver)reasons.push("construction, revue et approbation doivent être séparées");
 if(s.plugCents!==0)reasons.push("plug d'équilibrage non nul ou non déclaré");
 if(s.unresolvedCount!==0)reasons.push("éléments non résolus restants");
 if(!s.assumptionsApproved)reasons.push("hypothèses non approuvées");
 if(!s.formulaIntegrity)reasons.push("intégrité des formules non prouvée");
 if(!txt(s.modelVersion)||!txt(s.assumptionVersion))reasons.push("versions modèle/hypothèses manquantes");
 if(s.gate==="modele_integre"&&!(s.balanceBalanced&&s.cashTied&&s.escrowSeparated))reasons.push("bilan, trésorerie et séquestre VEFA doivent être réconciliés séparément");
 if(s.gate==="usage_decisionnel"&&!(s.limitationsShown&&s.sensitivitiesShown))reasons.push("limites et sensibilités requises avant décision");
 return{ready:reasons.length===0,reasons,decided:0,distributed:0,writePerformed:false};
}
function build(){return{total:ROWS.length,activesIci:0,signesIci:0,productionAuthorized:false,rows:ROWS,mention:"Quatre portes séquentielles, contrôles indépendants et séparation des tâches ; aucun agent ni préparateur n'approuve son propre travail, production NO-GO."}}
const api={GATES,ROWS,build,evaluate};if(typeof window!=="undefined")window.DIAVICIN_FINGATES=api;if(typeof module!=="undefined")module.exports=api;
})();
