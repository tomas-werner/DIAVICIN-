import {check} from './decisions.js';
const subject=['Identifiant du membre fictif','uuid'];
const roles=['editor','reviewer','viewer','admin'];
const actions={
  revoke:{subject,role:['Rôle actuel',roles]},
  role_review:{subject,role:['Rôle à contrôler',roles],decision:['Avis',['conserver','réexaminer']]},
  company_profile:{site:['Code établissement','ref'],locale:['Langue',['fr','ar']]},
  reminder_limit:{days:['Délai maximal de relance en jours','number']},
  audit_review:{period:['Mois de la revue','month'],result:['Conclusion',['conforme','écart']]},
  restore_review:{manifest:['Identifiant de restauration','uuid'],result:['Avis',['accepté','rejeté']]}
};
export const admin=Object.entries(actions).map(([kind,fields])=>({
  domain:'admin',kind,fields,key:d=>d.subject||d.period||d.manifest||d.site||'reminder',
  async verify(c,u,d){
    if(d.subject){
      const m=await c.query('select role from public.memberships where company_id=$1 and user_id=$2',[u.companyId,d.subject]);
      check(m.rows[0]?.role===d.role&&d.subject!==u.userId,'membre_refuse',403);
      if(kind==='revoke'&&d.role==='admin'){
        const remaining=await c.query("select count(*)::int n from public.memberships m where company_id=$1 and role='admin' and user_id<>$2 and not exists(select 1 from public.admin_revocations r where r.company_id=m.company_id and r.subject_id=m.user_id)",[u.companyId,d.subject]);
        check(remaining.rows[0].n>=2,'deux_administrateurs_requis',409);
      }
    }
    if(d.days!==undefined)check(d.days>=1&&d.days<=90,'delai_invalide');
    if(d.manifest){
      const m=await c.query('select restore_verified from public.backup_test_manifests where company_id=$1 and id=$2',[u.companyId,d.manifest]);
      check(m.rows.length===1&&(d.result==='rejeté'||m.rows[0].restore_verified),'restauration_non_prouvee');
    }
    if(d.site)check((await c.query(`select 1 from public.business_events where company_id=$1
      and domain='referentiels' and kind='site' and code=$2 and phase='approved'`,[u.companyId,d.site])).rows.length,'site_inconnu');
  },
  async apply(c,u,event){
    if(kind==='revoke')await c.query('insert into public.admin_revocations(company_id,subject_id,decision_version) values($1,$2,$3)',
      [u.companyId,event.data.subject,event.version]);
  }
}));
