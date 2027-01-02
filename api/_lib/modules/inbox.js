import {check} from './decisions.js';
const fields={record:['Fiche','uuid'],kind:['File','text'],due:['Échéance','text'],event:['Événement','text'],receipt:['Lecture','text']};
export async function inbox(c,u,action,input={}){
 check(u?.product==='business'&&['admin','reviewer'].includes(u.role),'operation_refusee',403);
 const args=[u.companyId,u.userId];
 if(action==='list'){
  const offset=Number(input.offset??0);check(Number.isSafeInteger(offset)&&offset>=0&&offset<=100000);
  const result=await c.query("select e.kind,e.code,e.version,e.data,r.read_at::text from public.business_events e left join public.workflow_receipts r on (r.company_id,r.kind,r.code,r.subject_id)=(e.company_id,e.kind,e.code,$2::uuid) where e.company_id=$1 and e.domain='workflow' and e.phase='approved' and e.kind in ('notice_queue','reminder_queue') order by e.recorded_at desc,e.kind,e.code limit 51 offset $3",[...args,offset]);
  return {fields,readonly:true,immutable:true,more:result.rows.length>50,rows:result.rows.slice(0,50).map(r=>({code:r.kind+'|'+r.code,version:r.version,phase:'approved',ack:!r.read_at,data:{...r.data,kind:r.kind,receipt:r.read_at||'Non lu'}}))};
 }
 check(action==='acknowledge'&&typeof input.code==='string'&&input.code.length<=160&&Number.isSafeInteger(input.version),'action_invalide');
 const i=input.code.indexOf('|'),kind=input.code.slice(0,i),code=input.code.slice(i+1);
 check(['notice_queue','reminder_queue'].includes(kind)&&code,'notification_invalide');
 const r=await c.query("insert into public.workflow_receipts(company_id,kind,code,version,subject_id) select company_id,kind,code,version,$2 from public.business_events where company_id=$1 and domain='workflow' and phase='approved' and kind=$3 and code=$4 and version=$5 on conflict do nothing returning code",[...args,kind,code,input.version]);
 if(!r.rows.length)check((await c.query('select 1 from public.workflow_receipts where company_id=$1 and subject_id=$2 and kind=$3 and code=$4 and version=$5',[...args,kind,code,input.version])).rows.length===1,'notification_introuvable',404);
 return {acknowledged:true};
}
