import {check} from './decisions.js';
export const portalLink={
 domain:'admin',kind:'portal_link',fields:{dossier:['Identifiant dossier fictif','uuid'],subject:['Sujet du portail','uuid'],kind:['Type',['buyer','tenant','coowner','supplier']],record:['Fiche Business validée','uuid'],recordVersion:['Version','number'],ref:['Référence fictive identique','ref']},
 key:d=>d.dossier,
 async verify(c,u,d){
  const types={buyer:['crm','Clients / acquéreurs'],tenant:['locatif','Baux'],coowner:['syndic','Copropriétaires'],supplier:['achats','Fournisseurs']};
  const r=(await c.query('select module,form,status,row_version,data from public.records where company_id=$1 and id=$2',[u.companyId,d.record])).rows[0];
  check(r&&r.status==='Validé'&&r.row_version===d.recordVersion&&r.data['Référence']===d.ref&&types[d.kind][0]===r.module&&types[d.kind][1]===r.form,'source_portail_refusee');
  check((await c.query("select 1 from public.memberships where company_id=$1 and user_id=$2 and role in ('viewer','editor')",[u.companyId,d.subject])).rows.length===1,'sujet_portail_refuse');
 }
};
