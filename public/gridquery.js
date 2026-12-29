// DIAVICIN lot 96 — copié/adapté de DIAVIFIN backend/grid_query.py (opérateurs/filtres/pivot), local, centimes exacts.
(function(){
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const OPERATORS=["eq","contains","gt","lt","empty","notEmpty"];
function matches(raw,operator,target){const a=norm(raw),b=norm(target);
 if(operator==="eq")return a===b;if(operator==="contains")return a.includes(b);
 if(operator==="empty")return a.trim()==="";if(operator==="notEmpty")return a.trim()!=="";
 const x=Number(String(raw??"").replace(",",".")),y=Number(String(target??"").replace(",","."));
 if(!Number.isFinite(x)||!Number.isFinite(y))return false;
 return operator==="gt"?x>y:x<y;}
function filter(rows,criteria,mode="all"){return(rows||[]).filter(r=>{const res=(criteria||[]).map(c=>matches(r[c.field],c.operator,c.value));
 return mode==="any"?res.some(Boolean):res.every(Boolean);});}
function pivot(rows,rowField,colField,measureCents){const cells={},rowTotals={},colTotals={};let total=0;
 for(const r of rows||[]){const rk=String(r[rowField]??"nd"),ck=String(r[colField]??"nd"),v=Number(r[measureCents]||0);
  cells[rk+"|"+ck]=(cells[rk+"|"+ck]||0)+v;rowTotals[rk]=(rowTotals[rk]||0)+v;colTotals[ck]=(colTotals[ck]||0)+v;total+=v;}
 return{cells,rowTotals,colTotals,totalCents:total};}
function page(rows,offset=0,limit=50){const lim=Math.max(1,Math.min(200,limit));return{total:(rows||[]).length,items:(rows||[]).slice(offset,offset+lim),offset,limit:lim};}
function build(entries){const rows=(entries||[]).filter(e=>!["Annulé","Rejeté"].includes((e.record||{}).Statut));
 const modules=new Set(rows.map(e=>e.module));
 return{operateurs:OPERATORS.length,saisies:rows.length,modules:modules.size,modes:2,mention:"Grille copiée/adaptée de DIAVIFIN : opérateurs égal/contient/supérieur/inférieur/vide, filtres all/any accent-insensibles, pivot somme centimes exacts, pagination bornée, grille serveur indexée à prouver."};}
const api={OPERATORS,matches,filter,pivot,page,build};if(typeof window!=="undefined")window.DIAVICIN_GRIDQUERY=api;if(typeof module!=="undefined")module.exports=api;})();
