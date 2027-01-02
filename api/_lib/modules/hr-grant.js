import {check} from './decisions.js';
export const hrGrant={
 domain:'admin',kind:'hr_grant',fields:{
 subject:['Membre fictif','uuid'],employee:['Salarié fictif','uuid'],
 permission:['Habilitation',['employee_read','employee_prepare','employee_approve','leave_review','payroll_read','payroll_prepare','payroll_approve']],
 state:['Décision',['grant','revoke']],from:['Début','date'],to:['Fin','date']
 },key:d=>d.subject+'|'+d.employee+'|'+d.permission,
 async verify(c,u,d){
  check(d.subject!==u.userId&&d.from<=d.to&&Date.parse(d.to)-Date.parse(d.from)<=366*86400000,'habilitation_invalide');
  check((await c.query("select 1 from public.memberships where company_id=$1 and user_id=$2 and role in ('admin','reviewer')",[u.companyId,d.subject])).rows.length===1,'sujet_rh_refuse');
 }
};
