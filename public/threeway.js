// DIAVICIN Rapprochement 3-way achats — commande / réception / facture par référence, écarts signalés.
(function(){
const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function build(entries){const groups=new Map();
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase();const r=e.record||{};
 if(['Annulé','Rejeté'].includes(r.Statut))continue;
 let kind=null;if(/commande/.test(s))kind='commande';else if(/réception|reception/.test(s))kind='reception';else if(/factures? fournisseurs?/.test(s))kind='facture';else continue;
 const ref=r['Référence commande']||r.Commande||r.Référence||'';if(!ref)continue;
 if(!groups.has(ref))groups.set(ref,{reference:ref,commande:0,reception:0,facture:0});
 groups.get(ref)[kind]+=cents(r['Montant TTC'])}
const rows=[...groups.values()].map(g=>({...g,conforme:g.commande>0&&g.commande===g.reception&&g.reception===g.facture,
 ecartCents:g.facture-g.commande,manquant:[!g.commande&&'commande',!g.reception&&'réception',!g.facture&&'facture'].filter(Boolean).join(', ')}));
return{total:rows.length,conformes:rows.filter(r=>r.conforme).length,rows}}
const api={build,cents};if(typeof window!=='undefined')window.DIAVICIN_THREEWAY=api;if(typeof module!=='undefined')module.exports=api;})();
