// DIAVICIN Recette — matrice de preuves UAT / production — lot 73, local, validation humaine.
(function(){
function build(entries){const list=entries||[];let validees=0,enAttente=0,rejetees=0,brouillons=0;
 for(const e of list){const s=(e.record||{}).Statut;if(s==='Validé'||s==='Clôturé')validees++;else if(s==='En attente validation')enAttente++;else if(s==='Rejeté')rejetees++;else brouillons++}
 return{total:list.length,validees,enAttente,rejetees,brouillons,tauxPreuve:list.length?Math.round(validees/list.length*100):null,mention:'Matrice locale de préparation ; preuves PR/UAT/SEC/NFR et recette mobile Yassine restent requises avant production'}}

const api={build};if(typeof window!=='undefined')window.DIAVICIN_UATEVIDENCE=api;if(typeof module!=='undefined')module.exports=api;})();
