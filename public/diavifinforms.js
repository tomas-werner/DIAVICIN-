// DIAVICIN lots 97-100 — écran des 115 formulaires DIAVIFIN copiés/adaptés, brouillon local après clic humain, zéro écriture serveur.
(function(){
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function decode(){return(window.DIAVICIN_DIAVIFIN_FORMS||[]).map(f=>({code:f[0],label:f[1],family:f[2],sqlForm:f[3],seedMissing:!!f[4],fields:f[5].map(x=>({key:x[0],label:x[1],sqlField:x[2],sqlType:x[3],sqlNotNull:!!x[4],seedMissing:!!x[5],inputType:x[6],required:!!x[7],readonly:!!x[8],order:x[9],displayMode:x[10],historicalRead:!!x[11],draftCreate:!!x[12]}))}));}
let cache=null;function forms(){if(!cache)cache=decode();return cache;}
function summary(){const f=forms();return{formulaires:f.length,champs:f.reduce((n,x)=>n+x.fields.length,0),familles:new Set(f.map(x=>x.family)).size,requis:f.reduce((n,x)=>n+x.fields.filter(y=>y.required).length,0),lectureSeule:f.reduce((n,x)=>n+x.fields.filter(y=>y.readonly).length,0)};}
function search(q){const t=norm(q).trim();if(!t)return forms();return forms().filter(f=>norm(f.code+" "+f.label+" "+f.family+" "+f.fields.map(x=>x.key+" "+x.label).join(" ")).includes(t));}
function get(code){return forms().find(f=>f.code===code)||null;}
function validate(form,values){const v=values||{};const missing=(form?form.fields:[]).filter(x=>x.required&&!x.readonly&&String(v[x.key]??"").trim()==="").map(x=>x.key);return{ok:missing.length===0,missing};}
function inputKind(x){return{amount:"number",number:"number",decimal:"number",date:"date",datetime:"datetime-local",checkbox:"checkbox",textarea:"textarea",json:"textarea"}[x.inputType]||"text";}
const api={forms,summary,search,get,validate,inputKind,norm};
if(typeof window!=="undefined")window.DIAVICIN_DIAVIFIN=api;
if(typeof module!=="undefined")module.exports=api;
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
const key=code=>"diavicin-diavifin-form:"+code;
function draft(code){try{return JSON.parse(localStorage.getItem(key(code))||"{}")}catch(e){return{}}}
function fieldHtml(x,v){const kind=inputKind(x);const req=x.required?" *":"";const dis=x.readonly?" disabled":"";
 const hint=esc(x.key)+" · "+esc(x.inputType)+" · "+esc(x.displayMode)+(x.readonly?" · lecture seule":"");
 let control="";
 if(kind==="textarea")control='<textarea data-dvf="'+esc(x.key)+'" rows="3"'+dis+'>'+esc(v)+"</textarea>";
 else if(kind==="checkbox")control='<input type="checkbox" data-dvf="'+esc(x.key)+'"'+(v==="true"||v===true?" checked":"")+dis+">";
 else{const ph=x.inputType==="relation"?"Référence de l'enregistrement lié":x.inputType==="select"?"Valeur (options serveur à brancher)":"";
  control='<input type="'+kind+'" data-dvf="'+esc(x.key)+'" value="'+esc(v)+'" placeholder="'+esc(ph)+'"'+(kind==="number"?' step="any"':"")+dis+">";}
 return "<label>"+esc(x.label)+req+control+'<span class="hint">'+hint+"</span></label>";}
function renderForm(){const sel=$("dvfSelect");if(!sel)return;const f=get(sel.value);const box=$("dvfFields");const meta=$("dvfMeta");
 if(!f){box.innerHTML='<p class="hint">Aucun formulaire.</p>';return;}
 const d=draft(f.code);const vals=d.values||{};
 meta.textContent=f.code+" · famille "+f.family+" · "+f.fields.length+" champs · "+f.fields.filter(x=>x.required).length+" requis"+(d.savedAt?" · brouillon local "+d.savedAt:" · aucun brouillon");
 const missing=f.fields.flatMap((x,i)=>x.seedMissing?[i+1]:[]);
 if(f.seedMissing||missing.length)meta.textContent+=" · source incomplète (DVF-"+String(forms().indexOf(f)+1).padStart(3,"0")+") · champs à vérifier : "+missing.join(", ")+". Aucune migration.";
 const groups=[["essential","Champs essentiels"],["detail","Détail"],["expert","Expert"]];
 box.innerHTML=groups.map(g=>{const xs=f.fields.filter(x=>x.displayMode===g[0]);if(!xs.length)return "";
  const inner='<div class="grid">'+xs.map(x=>fieldHtml(x,vals[x.key]??"")).join("")+"</div>";
  return g[0]==="expert"?"<details><summary>"+g[1]+" ("+xs.length+")</summary>"+inner+"</details>":"<h4>"+g[1]+" ("+xs.length+")</h4>"+inner;}).join("");}
function renderOptions(){const sel=$("dvfSelect");if(!sel)return;const cur=sel.value;const rows=search($("dvfSearch")?$("dvfSearch").value:"");
 sel.innerHTML=rows.map(f=>'<option value="'+esc(f.code)+'">'+esc(f.family+" · "+f.label+" ("+f.code+")")+"</option>").join("");
 if(rows.some(f=>f.code===cur))sel.value=cur;
 const s=summary();const note=$("dvfNote");if(note)note.textContent=s.formulaires+" formulaires DIAVIFIN · "+s.champs+" champs · brouillon local, validation humaine";
 renderForm();}
function collect(){const out={};document.querySelectorAll("[data-dvf]").forEach(el=>{out[el.getAttribute("data-dvf")]=el.type==="checkbox"?String(el.checked):el.value;});return out;}
function init(){if(!$("dvfSelect"))return;renderOptions();
 $("dvfSearch").addEventListener("input",renderOptions);
 $("dvfSelect").addEventListener("change",()=>{$("dvfMsg").textContent="";renderForm();});
 $("dvfSave").addEventListener("click",()=>{const f=get($("dvfSelect").value);if(!f)return;const values=collect();const v=validate(f,values);
  localStorage.setItem(key(f.code),JSON.stringify({code:f.code,values,missing:v.missing,savedAt:new Date().toISOString()}));
  $("dvfMsg").textContent=v.ok?"Brouillon local enregistré après vérification humaine. Aucune écriture serveur.":"Brouillon local enregistré. Requis manquants : "+v.missing.join(", ")+". Aucune écriture serveur.";
  renderForm();});
 $("dvfClear").addEventListener("click",()=>{const f=get($("dvfSelect").value);if(!f)return;localStorage.removeItem(key(f.code));$("dvfMsg").textContent="Brouillon local effacé.";renderForm();});}
init();
})();
