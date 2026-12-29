// DIAVICIN export global CSV — toutes saisies tous modules, échappement RFC 4180.
(function(){
const COLS=['module','formulaire','Référence','Libellé','Responsable','Date','Échéance','Statut','Priorité','Montant HT','TVA %','Montant TTC','Devise','Notes'];
const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[";\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function build(entries){
  const rows=(entries||[]).map(e=>{const r=e.record||{};
    return[e.module||'',e.form||'',...COLS.slice(2).map(c=>r[c]??'')];});
  const csv='﻿'+[COLS.join(';'),...rows.map(r=>r.map(cell).join(';'))].join('\r\n');
  return{csv,rows:rows.length,columns:COLS.length};
}
const api={build,COLS};
if(typeof window!=='undefined')window.DIAVICIN_EXPORTALL=api;
if(typeof module!=='undefined')module.exports=api;
})();
