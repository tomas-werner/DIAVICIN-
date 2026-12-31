// RH/paie : contrats spécialisés, indépendants du CRUD générique. Aucun bulletin/paiement émis.
import {validUuid,can} from './auth.js';
const fail=error=>({ok:false,error,writePerformed:false});
const uuid=v=>validUuid(v)&&v===v.toLowerCase();
const str=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=250;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const month=v=>typeof v==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const versioned=(x,t)=>x&&x.companyId===t&&uuid(x.id)&&pos(x.version);
const approved=x=>x?.status==='Validé'&&uuid(x.authorId)&&uuid(x.approverId)&&x.authorId!==x.approverId;
const unique=(items,key)=>{if(!Array.isArray(items)||items.length>10000)return null;const m=new Map();for(const x of items){const k=key(x);if(!k||m.has(k))return null;m.set(k,x)}return m};
const sum=(items,key)=>items.reduce((s,x)=>s+BigInt(key(x)),0n);
const safe=n=>n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER);
const actions={employee_read:'read',leave_review:'approve',payroll_prepare:'create',payroll_approve:'approve',payroll_read:'read',payroll_export:'export',payroll_aggregate:'read'};
export function checkHrScope({tenant,actor,grant,action,employeeId,asOf}={}){
 if(!uuid(tenant)||!date(asOf)||!actor?.human||actor.human!==true||actor.product!=='business'||actor.companyId!==tenant||!uuid(actor.userId)||!Object.hasOwn(actions,action)||!can(actor.role,actions[action]))return fail('identite_ou_action');
 if(!versioned(grant,tenant)||!approved(grant)||grant.active!==true||grant.userId!==actor.userId||grant.authorId===actor.userId||grant.approverId===actor.userId||!date(grant.from)||!date(grant.to)||grant.from>asOf||asOf>grant.to||!Array.isArray(grant.actions)||!grant.actions.includes(action))return fail('habilitation_specialisee_absente');
 if(action==='payroll_aggregate')return {ok:true,aggregateOnly:true,writePerformed:false};
 if(!uuid(employeeId)||!Array.isArray(grant.employeeIds)||!grant.employeeIds.includes(employeeId))return fail('employe_hors_perimetre');
 return {ok:true,aggregateOnly:false,writePerformed:false};
}
export function reviewPayrollDraft({tenant,actor,grant,asOf,period,employee,employment,policy,payroll,components,sourceProof}={}){
 if(!month(period)||!date(asOf)||period>asOf.slice(0,7)||!versioned(employee,tenant)||!approved(employee)||employee.active!==true||!checkHrScope({tenant,actor,grant,action:'payroll_approve',employeeId:employee.id,asOf}).ok)return fail('contexte_autorisation_paie');
 const [year,mon]=period.split('-').map(Number),lastDay=new Date(Date.UTC(year,mon,0)).toISOString().slice(0,10);
 if(!versioned(employment,tenant)||!approved(employment)||employment.employeeId!==employee.id||employment.employeeVersion!==employee.version||!date(employment.from)||!date(employment.to)||employment.from>period+'-01'||employment.to<lastDay||employment.currency!=='MAD')return fail('contrat_travail');
 if(!versioned(policy,tenant)||!approved(policy)||policy.active!==true||policy.country!=='MA'||!date(policy.from)||!date(policy.to)||policy.from>period+'-01'||policy.to<lastDay||!str(policy.expertEvidence)||!Array.isArray(policy.requiredComponentCodes)||!policy.requiredComponentCodes.length||!unique(policy.requiredComponentCodes,c=>str(c)?c:null))return fail('politique_paie_a_valider');
 if(!versioned(payroll,tenant)||payroll.status!=='En attente validation'||payroll.employeeId!==employee.id||payroll.employeeVersion!==employee.version||payroll.employmentId!==employment.id||payroll.employmentVersion!==employment.version||payroll.period!==period||payroll.currency!=='MAD'||!uuid(payroll.authorId)||payroll.authorId===actor.userId||payroll.policyId!==policy.id||payroll.policyVersion!==policy.version)return fail('bulletin_version_ou_separation');
 if(!versioned(sourceProof,tenant)||!approved(sourceProof)||sourceProof.employeeId!==employee.id||sourceProof.payrollId!==payroll.id||sourceProof.payrollVersion!==payroll.version||sourceProof.policyId!==policy.id||sourceProof.policyVersion!==policy.version||sourceProof.period!==period||!str(sourceProof.evidenceRef))return fail('preuve_experte');
 const definitions=unique(policy.components,c=>c&&str(c.code)&&['earning','employee_deduction','employer_cost'].includes(c.kind)?c.code:null);
 if(!definitions||definitions.size!==policy.requiredComponentCodes.length||policy.requiredComponentCodes.some(code=>!definitions.has(code)))return fail('nature_composants_politique');
 const rows=unique(components,c=>versioned(c,tenant)&&approved(c)&&c.payrollId===payroll.id&&c.payrollVersion===payroll.version&&c.employeeId===employee.id&&c.period===period&&c.policyId===policy.id&&c.policyVersion===policy.version&&str(c.code)&&definitions.get(c.code)?.kind===c.kind&&nat(c.amountCents)&&str(c.calculationEvidence)?c.code:null);
 if(!rows||!unique(components,c=>c.id)||rows.size!==policy.requiredComponentCodes.length||policy.requiredComponentCodes.some(code=>!rows.has(code)))return fail('composants_non_approuves');
 const gross=sum(components.filter(c=>c.kind==='earning'),c=>c.amountCents),deduction=sum(components.filter(c=>c.kind==='employee_deduction'),c=>c.amountCents),employer=sum(components.filter(c=>c.kind==='employer_cost'),c=>c.amountCents);
 if(!safe(gross)||gross===0n||!safe(gross-deduction)||!safe(gross+employer))return fail('montants_paie');
 if(payroll.grossCents!==Number(gross)||payroll.netCents!==Number(gross-deduction)||payroll.employerCostCents!==Number(gross+employer))return fail('ecart_bulletin');
 return {ok:true,decision:'bulletin_a_valider_humainement',payrollId:payroll.id,payrollVersion:payroll.version,grossCents:Number(gross),netCents:Number(gross-deduction),employerCostCents:Number(gross+employer),writePerformed:false};
}
export function reviewLeaveRequest({tenant,actor,grant,asOf,employee,policy,balance,request,existing}={}){
 if(!versioned(employee,tenant)||!approved(employee)||employee.active!==true||!checkHrScope({tenant,actor,grant,action:'leave_review',employeeId:employee.id,asOf}).ok)return fail('contexte_conge');
 if(!versioned(policy,tenant)||!approved(policy)||policy.active!==true||!date(policy.from)||!date(policy.to)||!Array.isArray(policy.workdays)||!policy.workdays.length||new Set(policy.workdays).size!==policy.workdays.length||policy.workdays.some(d=>!Number.isInteger(d)||d<0||d>6)||!Array.isArray(policy.holidays)||policy.holidays.some(d=>!date(d))||!str(policy.calendarEvidence))return fail('calendrier_a_valider');
 if(!versioned(balance,tenant)||!approved(balance)||balance.employeeId!==employee.id||balance.policyId!==policy.id||balance.policyVersion!==policy.version||!nat(balance.availableDays))return fail('solde_conge');
 if(!versioned(request,tenant)||request.status!=='En attente validation'||request.employeeId!==employee.id||request.balanceId!==balance.id||request.balanceVersion!==balance.version||request.policyId!==policy.id||request.policyVersion!==policy.version||!uuid(request.authorId)||request.authorId===actor.userId||!date(request.from)||!date(request.to)||request.from>request.to||request.from<policy.from||request.to>policy.to)return fail('demande_conge');
 const days=(Date.parse(request.to)-Date.parse(request.from))/86400000+1;if(days>366)return fail('intervalle_conge');
 const rows=unique(existing,d=>versioned(d,tenant)&&d.employeeId===employee.id&&['Validé','En attente validation'].includes(d.status)&&date(d.from)&&date(d.to)&&d.from<=d.to?d.id:null);
 if(!rows||existing.some(d=>d.id===request.id||d.from<=request.to&&d.to>=request.from))return fail('conge_chevauchant');
 let count=0;for(let t=Date.parse(request.from);t<=Date.parse(request.to);t+=86400000){const d=new Date(t);if(policy.workdays.includes(d.getUTCDay())&&!policy.holidays.includes(d.toISOString().slice(0,10)))count++}
 if(count===0||count>balance.availableDays)return fail('solde_insuffisant_ou_aucun_jour');
 return {ok:true,decision:'conge_a_valider_humainement',requestId:request.id,requestVersion:request.version,days:count,remainingDays:balance.availableDays-count,writePerformed:false};
}
