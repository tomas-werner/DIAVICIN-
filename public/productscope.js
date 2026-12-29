// DIAVICIN lot 112 — séparation des 3 produits : périmètres autorisés/refusés (CDC §1, écart audit 1).
(function(){
const SCOPES={
"business":{name:"DIAVICIN Business",autorise:["données métier du tenant","CRM/ventes/achats/opérations","immobilier/VEFA","comptabilité/trésorerie","documents/reporting"],
 refuse:["autres tenants","administration éditeur SaaS","plans/licences d'autres clients"]},
"saas-admin":{name:"SaaS Administration (éditeur)",autorise:["tenants/abonnements/plans","licences/facturation SaaS","support/consommation","supervision"],
 refuse:["données métier des tenants (aucun accès automatique)","comptabilité des clients","documents des clients"]},
"portails":{name:"Portails externes",autorise:["ses dossiers","ses documents","ses échéances/paiements","ses demandes/échanges sécurisés"],
 refuse:["dossiers d'autres clients","données internes de la société","paramétrage","comptabilité"]}};
function canAccess(product,resource){const s=SCOPES[product];if(!s)return{ok:false,motif:"produit inconnu"};
 const r=String(resource||"").toLowerCase();
 for(const x of s.refuse)if(r.includes(x.split(" (")[0].toLowerCase().slice(0,18)))return{ok:false,motif:"refusé : "+x};
 for(const x of s.autorise)if(r.includes(x.split("/")[0].toLowerCase().slice(0,18)))return{ok:true,motif:"autorisé : "+x};
 return{ok:false,motif:"hors périmètre explicite — refus par défaut (fail-closed)"};}
function build(){const ids=Object.keys(SCOPES);
 return{produits:ids.length,
  autorise:ids.reduce((n,i)=>n+SCOPES[i].autorise.length,0),
  refuse:ids.reduce((n,i)=>n+SCOPES[i].refuse.length,0),auto:0,
  mention:"Séparation des 3 produits : admin SaaS ≠ admin client, aucun accès automatique aux données métier des tenants, portail limité à ses dossiers, refus par défaut. Comptes, journaux et interfaces réellement distincts restent à prouver côté serveur."};}
const api={SCOPES,canAccess,build};
if(typeof window!=="undefined")window.DIAVICIN_PRODUCTSCOPE=api;if(typeof module!=="undefined")module.exports=api;})();
