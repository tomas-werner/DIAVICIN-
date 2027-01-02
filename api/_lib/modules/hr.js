import {randomUUID} from 'node:crypto';
import {validUuid} from '../auth.js';
import {hrForms,validHrFixture} from '../hr-test-read.js';
import {check,lock,validate} from './decisions.js';

const labels={ref:'Référence fictive',state:'État',stage:'Étape',category:'Nature',start:'Début',end:'Fin',period:'Période',course:'Formation',hours:'Heures',days:'Jours',cents:'Centimes fictifs',gross:'Brut fictif en centimes',net:'Net fictif en centimes',scheme:'Régime'};
const phase={'En attente validation':'pending','Validé':'approved','Rejeté':'rejected'};
const dto=(r,u)=>({code:r.id,version:r.version,phase:phase[r.status],data:r.data,
  review:r.status==='En attente validation'&&r.author_id!==u.userId});
async function reconcile(c,company,employee,d){
  const {rows}=await c.query(`select data from (select distinct on(id) id,data from public.hr_test_dossiers
    where company_id=$1 and employee_id=$2 and kind='payroll_component' and status='Validé'
    order by id,version desc) a where data->>'period'=$3`,[company,employee,d.period]);
  let gross=0,deductions=0;
  for(const {data} of rows){
    check(validHrFixture('payroll_component',data),'composante_invalide');
    if(data.category==='earning')gross+=data.cents;
    if(data.category==='employee_deduction')deductions+=data.cents;
  }
  check(gross>0&&d.gross===gross&&d.net===gross-deductions,'bulletin_non_rapproche');
}
export async function hrAct(c,u,kind,action,input={}){
  check(Object.hasOwn(hrForms,kind)&&u?.product==='business'&&['admin','reviewer'].includes(u.role)
    &&validUuid(u.companyId)&&validUuid(u.userId),'acte_rh_refuse',403);
  const fields={employeeId:['Salarié fictif (UUID)','uuid']};
  for(const [k,t] of Object.entries(hrForms[kind][1])){
    fields[k]=[labels[k],Array.isArray(t)?t:({period:'month',ref:'ref',date:'date'}[t]||'number')];
  }
  const proof=await c.query(`select count(*)::int n from pg_class where oid in
    ('public.hr_test_dossiers'::regclass,'public.hr_access_grants'::regclass) and relforcerowsecurity
    and row_security_active(oid) and not has_any_column_privilege(oid,'UPDATE,INSERT WITH GRANT OPTION')
    and not has_table_privilege(oid,'DELETE,TRUNCATE,TRIGGER')`);
  check(proof.rows[0].n===2,'droits_rh_excessifs',503);
  const args=[u.companyId,kind];
  if(action==='list'){
    const offset=Number(input.offset??0);
    check(Number.isSafeInteger(offset)&&offset>=0&&offset<=100000);
    const r=await c.query(`select * from (select distinct on(id) id,version,status,author_id,data
      from public.hr_test_dossiers where company_id=$1 and kind=$2 and synthetic and author_id is not null
      order by id,version desc) latest order by id limit 51 offset $3`,[...args,offset]);
    check(r.rows.every(row=>phase[row.status]&&validHrFixture(kind,row.data)),'lecture_rh_incoherente',503);
    return {fields,more:r.rows.length>50,rows:r.rows.slice(0,50).map(row=>dto(row,u))};
  }
  const propose=action==='propose';
  check(['propose','approve','reject'].includes(action)&&Number.isSafeInteger(input.version)&&input.version>=0);
  if(propose)validate(fields,input.data);
  const first=propose&&input.version===0;
  check(first?!input.code:validUuid(input.code),'identite_acte_invalide');
  await lock(c,u.companyId,'hr');
  const id=first?randomUUID():input.code;
  const old=first?null:(await c.query(`select version,employee_id,status,author_id,data from public.hr_test_dossiers
    where company_id=$1 and kind=$2 and id=$3 and synthetic and author_id is not null order by version desc limit 1`,[...args,id])).rows[0];
  check(first||old?.version===input.version,'version_obsolete',409);
  check(propose?old?.status!=='En attente validation':
    old.status==='En attente validation'&&old.author_id!==u.userId&&input.data===undefined,'revue_rh_refusee',403);
  const employee=first?input.data.employeeId:old.employee_id;
  const data=propose?{...input.data}:old.data;
  if(propose){check(data.employeeId===employee,'salarie_immuable');delete data.employeeId}
  check(validHrFixture(kind,data)&&(!old||old.data.ref===data.ref),'acte_rh_invalide');
  if(action!=='reject'){
    if(kind==='leave')check(data.days>0&&data.days<=1+(Date.parse(data.end)-Date.parse(data.start))/86400000,'duree_invalide');
    if(kind==='payslip')await reconcile(c,u.companyId,employee,data);
    if(first){
      const dup=await c.query(`select 1 from public.hr_test_dossiers where company_id=$1 and kind=$2
        and employee_id=$3 and data->>'ref'=$4 limit 1`,[...args,employee,data.ref]);
      check(!dup.rows.length,'reference_deja_utilisee',409);
    }
  }
  const status={propose:'En attente validation',approve:'Validé',reject:'Rejeté'}[action];
  const r=await c.query(`insert into public.hr_test_dossiers(company_id,kind,id,employee_id,version,previous_version,
    data,status,synthetic,author_id,actor_id) values($1,$2,$3,$4,$5,$6,$7,$8,true,$9,$10)
    returning id,version,data,status,author_id`,[...args,id,employee,input.version+1,input.version||null,
    data,status,propose?u.userId:old.author_id,u.userId]);
  return {record:dto(r.rows[0],u)};
}
