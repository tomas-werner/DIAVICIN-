// DIAVICIN GED — registre versions, empreintes et signatures — lot 70, local, validation humaine.
(function(){
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function val(r,names){for(const [k,v] of Object.entries(r)){if(names.some(n=>norm(k).includes(n)))return v}return ''}
function build(entries){const docs=(entries||[]).filter(e=>/document|ged|ocr|contrat|acte|piece/.test(norm(e.module+' '+e.form)));let versions=0,sansEmpreinte=0,signes=0;
 for(const e of docs){const r=e.record||{};const v=parseInt(val(r,['version']),10);versions+=Number.isFinite(v)&&v>0?v:1;if(!String(val(r,['empreinte','hash','sha'])).trim())sansEmpreinte++;if(/signe|valide|approuve/.test(norm(val(r,['signature','statut']))))signes++}
 return{documents:docs.length,versions,sansEmpreinte,signes,mention:'Registre local de préparation ; upload signé Cloudinary, antivirus et signature qualifiée restent des portes externes'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_DOCREGISTRY=api;if(typeof module!=='undefined')module.exports=api;})();
