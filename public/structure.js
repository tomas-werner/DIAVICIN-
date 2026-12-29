// DIAVICIN lot 105 — structure conventionnée du cahier des charges (4 PDF, SYNTHESE-PDF §1-3).
(function(){
const PRODUCTS=[
 {id:"business",name:"DIAVICIN Business",users:"Collaborateurs des entreprises clientes",role:"ERP quotidien : CRM, ventes, achats, opérations, immobilier, comptabilité, trésorerie, documents, reporting"},
 {id:"saas-admin",name:"SaaS Administration (éditeur)",users:"Équipe de l'éditeur",role:"Tenants, abonnements, plans, licences, facturation SaaS, support, consommation, supervision — aucun accès automatique aux données métier des tenants"},
 {id:"portails",name:"Portails externes",users:"Acquéreurs, locataires, copropriétaires, fournisseurs, partenaires",role:"Consultation limitée, documents, échéances/paiements, demandes, échanges sécurisés"}];
const LAYERS=[
 {id:"socle",name:"Socle ERP commun",role:"Tenants, sociétés, tiers, documents, workflow, ventes/achats génériques, comptabilité, trésorerie, audit, reporting — sans règle immobilière obligatoire"},
 {id:"immobilier",name:"Domaine immobilier",role:"Foncier, études, programmes, bâtiments, étages, lots, chantiers, commercialisation, contrats, VEFA, paiements, livraison, SAV, location, syndic"},
 {id:"extension",name:"Extensions sectorielles",role:"Activables par tenant et versionnées : RH/paie, fiscalité pays, qualité/HSE, BTP avancé, industrie, commerce, services, transport, maintenance, BIM/GIS"}];
const NAV=["Accueil","Référentiels","Gestion commerciale","Achats","Opérations","Immobilier","Finance","Documents et workflows","Analyse","Administration"];
const IMM=[["IMM-01","CRM immobilier"],["IMM-02","Foncier et maîtrise foncière"],["IMM-03","Études et faisabilité"],["IMM-04","Programmes immobiliers"],["IMM-05","Bâtiments, étages et lots"],["IMM-06","Projets et chantiers"],["IMM-07","Achats et fournisseurs immobiliers"],["IMM-08","Commercialisation"],["IMM-09","Contrats et ventes"],["IMM-10","VEFA, appels de fonds et paiements"],["IMM-11","Livraison et SAV"],["IMM-12","Gestion locative"],["IMM-13","Syndic et copropriété"],["IMM-14","Comptabilité immobilière"],["IMM-15","Pilotage et BI immobilière"]];
const CORE=[["CORE-01","Organisations"],["CORE-02","Tiers"],["CORE-03","Catalogue"],["CORE-04","Ventes"],["CORE-05","Achats"],["CORE-06","Stocks"],["CORE-07","Comptabilité"],["CORE-08","Trésorerie"],["CORE-09","Projets"],["CORE-10","RH (extension)"],["CORE-11","Documents"],["CORE-12","Workflow"],["CORE-13","Reporting"],["CORE-14","Audit"]];
const MATURITY=["EXISTANT-DOCUMENTÉ","CODE-PRÉSENT","MIGRATION-PRÉPARÉE","TEST-LOCAL","STAGING-VALIDÉ","PRODUCTION-VALIDÉ"];
const CYCLE_MINIMAL=["programme","bâtiments","lots","prospect/acquéreur","réservation","contrat","échéancier","appel de fonds","encaissement","impayés","livraison","clôture du dossier"];
// Correspondance des 29 modules actuels : produit, couche, codes CDC, entrée navigation.
const MAP={
 direction:["business","socle",["IMM-15","CORE-13"],"Accueil"],
 foncier:["business","immobilier",["IMM-02","IMM-03"],"Immobilier"],
 projets:["business","immobilier",["IMM-04","IMM-06","CORE-09"],"Immobilier"],
 stock:["business","immobilier",["IMM-05","IMM-08"],"Immobilier"],
 crm:["business","immobilier",["IMM-01","CORE-02"],"Gestion commerciale"],
 ventes:["business","immobilier",["IMM-09","IMM-10","CORE-04"],"Gestion commerciale"],
 actes:["business","immobilier",["IMM-09","CORE-11"],"Immobilier"],
 chantier:["business","immobilier",["IMM-06","CORE-09"],"Opérations"],
 achats:["business","socle",["IMM-07","CORE-05"],"Achats"],
 stocks:["business","socle",["CORE-06"],"Opérations"],
 finance:["business","socle",["CORE-08"],"Finance"],
 compta:["business","socle",["IMM-14","CORE-07"],"Finance"],
 fiscal:["business","extension",["CORE-07"],"Finance"],
 banque:["business","socle",["CORE-08"],"Finance"],
 rh:["business","extension",["CORE-10"],"Administration"],
 paie:["business","extension",["CORE-10"],"Administration"],
 locatif:["business","immobilier",["IMM-12"],"Immobilier"],
 syndic:["business","immobilier",["IMM-13"],"Immobilier"],
 sav:["business","immobilier",["IMM-11"],"Opérations"],
 qualite:["business","extension",["CORE-09","CORE-14"],"Opérations"],
 ged:["business","socle",["CORE-11"],"Documents et workflows"],
 bi:["business","socle",["IMM-15","CORE-13"],"Analyse"],
 admin:["business","socle",["CORE-01","CORE-14"],"Administration"],
 referentiels:["business","socle",["CORE-01","CORE-02","CORE-03"],"Référentiels"],
 workflow:["business","socle",["CORE-12"],"Documents et workflows"],
 portails:["portails","immobilier",["IMM-01","IMM-12","IMM-13"],"Immobilier"],
 saas:["saas-admin","socle",["CORE-01"],"Administration"],
 "immo-actifs":["business","socle",["CORE-06","CORE-07"],"Opérations"],
 controle:["business","socle",["CORE-13","IMM-15"],"Analyse"]};
function classify(moduleId){const m=MAP[moduleId];if(!m)return null;
 return{product:m[0],layer:m[1],codes:m[2],nav:m[3],
  productName:(PRODUCTS.find(p=>p.id===m[0])||{}).name||m[0],
  layerName:(LAYERS.find(l=>l.id===m[1])||{}).name||m[1]};}
function audit(modules){const ids=(modules||[]).map(m=>m.id||m);
 const unmapped=ids.filter(id=>!MAP[id]);
 const byNav={},byProduct={},byLayer={};
 for(const id of ids){const c=classify(id);if(!c)continue;
  byNav[c.nav]=(byNav[c.nav]||0)+1;byProduct[c.product]=(byProduct[c.product]||0)+1;byLayer[c.layer]=(byLayer[c.layer]||0)+1;}
 const codesCovered=new Set(Object.values(MAP).flatMap(m=>m[2]));
 return{modules:ids.length,mapped:ids.length-unmapped.length,unmapped,byNav,byProduct,byLayer,
  navCovered:Object.keys(byNav).length,immCovered:IMM.filter(([c])=>codesCovered.has(c)).length,
  coreCovered:CORE.filter(([c])=>codesCovered.has(c)).length,
  maturity:"TEST-LOCAL",productionAuthorized:false};}
function build(entries,modules){const a=audit(modules||Object.keys(MAP));
 return{produits:PRODUCTS.length,couches:LAYERS.length,nav:NAV.length,imm:IMM.length,core:CORE.length,
  modules:a.modules,mapped:a.mapped,unmapped:a.unmapped.length,navCovered:a.navCovered,
  immCovered:a.immCovered,coreCovered:a.coreCovered,maturity:a.maturity,auto:0,
  mention:"Structure conventionnée CDC : 3 produits distincts, 3 couches, IMM-01→15, CORE-01→14, navigation 10 entrées, cycle minimal "+CYCLE_MINIMAL.join(" → ")+". Maturité TEST-LOCAL : décrire ≠ déployer, production NO-GO."};}
function groupNav(modules,query){const q=String(query||"").toLowerCase();
 const groups=NAV.map(nav=>({nav,modules:(modules||[]).filter(m=>{const c=classify(m.id);
  return c&&c.nav===nav&&(!q||(m.name+" "+(m.forms||[]).join(" ")+" "+c.codes.join(" ")+" "+c.productName+" "+c.layerName).toLowerCase().includes(q));})}));
 return groups.filter(g=>g.modules.length);}
const api={PRODUCTS,LAYERS,NAV,IMM,CORE,MATURITY,CYCLE_MINIMAL,MAP,classify,audit,build,groupNav};
if(typeof window!=="undefined")window.DIAVICIN_STRUCTURE=api;if(typeof module!=="undefined")module.exports=api;})();
