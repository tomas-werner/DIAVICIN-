import {check,current} from './decisions.js';
import {allowedForm} from '../record-contract.js';
const record=['Fiche générique (UUID)','uuid'];
const reviewer=['Contrôleur (UUID)','uuid'];
const delegate=['Délégataire (UUID)','uuid'];
const due=['Échéance','date'];
const domain='workflow';
const fields={
  circuit:{record,reviewer,due},
  delegation:{record,reviewer,delegate,from:['Début','date'],due},
  reminder_queue:{record,due},
  notice_queue:{record,event:['Événement',['validation','rejet','échéance']]},
  exception_review:{record,outcome:['Suite',['réexaminer','classer']]},
  review_request:{record,due}
};
export const workflow=Object.entries(fields).map(([kind,fields])=>({
  domain,kind,fields,key:d=>d.record+(d.event?'/'+d.event:'')+(kind==='reminder_queue'?'/'+d.due:''),
  async verify(c,u,d){
    const r=(await c.query(`select module,form,status,created_by,current_date::text as today,
      ($3::date-current_date) as days from public.records where company_id=$1 and id=$2 for update`,
      [u.companyId,d.record,d.due??null])).rows[0];
    check(r&&allowedForm(r.module,r.form),'fiche_refusee',403);
    if(d.due)check(r.days>=0,'echeance_depassee');
    if(d.reviewer){
      const actors=d.delegate?[d.reviewer,d.delegate]:[d.reviewer];
      check(!actors.includes(r.created_by)&&new Set(actors).size===actors.length,'conflit_interets',403);
      const members=await c.query(`select user_id from public.memberships where company_id=$1
        and user_id=any($2::uuid[]) and role in ('admin','reviewer')`,[u.companyId,actors]);
      check(members.rows.length===actors.length,'controleur_refuse',403);
    }
    if(kind==='delegation'){
      const circuit=await current(c,u,domain,'circuit',d.record);
      check(circuit?.data.reviewer===d.reviewer&&d.from<=d.due&&d.due<=circuit.data.due,'delegation_invalide');
    }
    if(kind==='exception_review')check(['Rejeté','Annulé'].includes(r.status),'exception_absente');
    else if(kind==='notice_queue')check(({validation:'Validé',rejet:'Rejeté','échéance':'En attente validation'})[d.event]===r.status,'evenement_absent');
    else check(r.status==='En attente validation','hors_file');
    if(kind==='reminder_queue'){
      const limit=await current(c,u,'admin','reminder_limit','reminder');
      // La politique des paramètres est réservée aux administrateurs.
      check(u.role==='admin'&&limit&&r.days<=limit.data.days,'delai_non_autorise',403);
    }
    if(kind.endsWith('_queue'))check(!await current(c,u,domain,kind,this.key(d)),'deja_en_file',409);
  }
}));
