// DIAVICIN lot 103 — copié/adapté de DIAVIFIN backend/import_center.py, local, plan seulement.
(function(){
function parseCsv(text){const lines=String(text||"").trim().split(/\r?\n/).filter(Boolean);
 if(!lines.length)return{header:[],rows:[]};const header=lines[0].split(";").map(x=>x.trim());
 return{header,rows:lines.slice(1).map(l=>{const v=l.split(";");const o={};header.forEach((h,i)=>o[h]=(v[i]||"").trim());return o;})};}
function plan(rows,required){const seen=new Set(),errors=[];let totalCents=0;
 (rows||[]).forEach((r,i)=>{for(const f of required||[])if(!r[f])errors.push({ligne:i+2,champ:f,type:"requis"});
  const key=(r.Référence||r.Reference||"")+"|"+(r.Libellé||r.Libelle||"");
  if(key!=="|"&&seen.has(key))errors.push({ligne:i+2,type:"doublon"});seen.add(key);
  const m=Number(String(r.Montant??"").replace(",","."));if(r.Montant&&!Number.isFinite(m))errors.push({ligne:i+2,type:"montant"});
  else if(Number.isFinite(m))totalCents+=Math.round(m*100);});
 return{lignes:(rows||[]).length,erreurs:errors,totalCents,pret:errors.length===0,writePerformed:false};}
function build(entries){const rows=(entries||[]).filter(e=>!["Annulé","Rejeté"].includes((e.record||{}).Statut));
 return{saisies:rows.length,modules:new Set(rows.map(e=>e.module)).size,controles:3,auto:0,
 mention:"Import center copié/adapté de DIAVIFIN : parse CSV, plan requis/doublons/montants centimes exacts, reçus à vérifier, commit en plan seulement après revue humaine, import tracé serveur à prouver."};}
const api={parseCsv,plan,build};if(typeof window!=="undefined")window.DIAVICIN_IMPORTCENTER=api;if(typeof module!=="undefined")module.exports=api;})();
