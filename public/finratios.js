// DIAVICIN lot 95 — copié/adapté de DIAVIFIN backend/financial_analysis.py (indisponibles motivés), local, nd honnête.
(function(){
const UNAVAILABLE=[{code:"CAF",reason:"Ventilation des charges et produits non décaissés/encaissés, cessions et reprises nécessaire."},{code:"DSCR",reason:"Service de la dette et flux disponibles documentés nécessaires."},{code:"ROIC",reason:"Capital investi moyen et résultat opérationnel après impôt documentés nécessaires."},{code:"DELAIS",reason:"Flux HT/TTC homogènes, achats et encours moyens nécessaires."}];
const cents=v=>{const n=Number(String(v??"").replace(/\s/g,"").replace(",","."));return Number.isFinite(n)&&String(v??"").trim()!==""?Math.round(n*100):null;};
const pct=(num,den)=>num===null||den===null||den===0?null:Math.round(num/den*10000)/100;
function build(entries){let rn=null,cp=null,actif=null,ca=null;
 for(const e of entries||[]){const r=e.record||{};if(["Annulé","Rejeté"].includes(r.Statut))continue;
  rn=rn??cents(r["Résultat net"]??r["Resultat net"]);cp=cp??cents(r["Capitaux propres"]);actif=actif??cents(r["Total actif"]??r.Actif);ca=ca??cents(r["Chiffre d'affaires"]??r["Chiffre d’affaires"]??r.CA);}
 const roe=pct(rn,cp),roa=pct(rn,actif),marge=pct(rn,ca);
 return{roe,roa,margeNette:marge,indisponibles:UNAVAILABLE.length,calcules:[roe,roa,marge].filter(x=>x!==null).length,unavailable:UNAVAILABLE,
 mention:"Ratios copiés/adaptés de DIAVIFIN : ROE/ROA/marge nette seulement si champs saisis, sinon nd ; CAF/DSCR/ROIC/délais indisponibles motivés, aucun chiffre inventé, pas de certification."};}
const api={UNAVAILABLE,build};if(typeof window!=="undefined")window.DIAVICIN_FINRATIOS=api;if(typeof module!=="undefined")module.exports=api;})();
