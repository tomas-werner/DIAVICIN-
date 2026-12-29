// DIAVICIN lot 127 — facturation SaaS préparée, prorata centimes exacts, aucune facture ni prélèvement automatique.
(function(){const cents=v=>{const n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?Math.round(n*100):0};
function line(r){r=r||{};const mensuel=cents(r['Prix mensuel']??r['Prix plan']??r.Montant);const jours=Number(r['Jours utilisés']||r['Jours']||30)||30;const periode=Number(r['Jours période']||30)||30;
const ht=Math.round(mensuel*Math.min(Math.max(jours,0),periode)/periode);const taux=Number(String(r['TVA %']||'').replace(',','.'))||0;const tva=Math.round(ht*taux/100);
return{htCents:ht,tvaCents:tva,ttcCents:ht+tva,impaye:/impay|retard/i.test(r.Statut||''),incomplet:!(r.Plan||r.Licence)||!mensuel||!(r.Tenant||r.Société||r.Client)}}
function build(entries){let lignes=0,impayes=0,incomplets=0,htCents=0,tvaCents=0,ttcCents=0;
for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/saas|licence|tenant|abonnement/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;const x=line(r);lignes++;if(x.impaye)impayes++;if(x.incomplet)incomplets++;htCents+=x.htCents;tvaCents+=x.tvaCents;ttcCents+=x.ttcCents}
return{lignes,impayes,incomplets,htCents,tvaCents,ttcCents,auto:0,mention:'Facturation SaaS préparée en prorata centimes exacts, taxes seulement si paramétrées ; aucune facture, aucun prélèvement ni provisioning automatique.'}}
const api={build,line};if(typeof window!=='undefined')window.DIAVICIN_SAASBILLING=api;if(typeof module!=='undefined')module.exports=api;})();
