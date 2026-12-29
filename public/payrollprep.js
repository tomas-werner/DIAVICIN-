// DIAVICIN lot 117 — bulletins de paie préparés à valider, aucun taux réglementaire inventé.
(function(){const cents=v=>{const x=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(x)?Math.round(x*100):0};
function prepare(r){r=r||{};const brut=cents(r['Salaire brut']||r.Brut),primes=cents(r.Primes),retenues=cents(r.Retenues||r.Cotisations),avances=cents(r.Avances);
return{brutCents:brut,primesCents:primes,retenuesCents:retenues,avancesCents:avances,netCents:brut+primes-retenues-avances,complet:!!(r.Employé||r.Employe||r.Responsable)&&brut>0}}
function build(entries){let bulletins=0,incomplets=0,brutCents=0,netCents=0;for(const e of entries||[]){const s=((e.module||'')+' '+(e.form||'')).toLowerCase(),r=e.record||{};
if(!/bulletin|paie/.test(s)||['Annulé','Rejeté'].includes(r.Statut))continue;const p=prepare(r);bulletins++;if(!p.complet)incomplets++;brutCents+=p.brutCents;netCents+=p.netCents}
return{bulletins,incomplets,brutCents,netCents,auto:0,mention:'Bulletins préparés depuis les saisies, paramètres et conformité paie à valider humainement ; aucun paiement ni déclaration automatique.'}}
const api={build,prepare};if(typeof window!=='undefined')window.DIAVICIN_PAYROLLPREP=api;if(typeof module!=='undefined')module.exports=api;})();
