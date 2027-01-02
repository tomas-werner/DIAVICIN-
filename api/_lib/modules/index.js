import {gedIntake,privateFile} from './ged-private.js';
import {hrGrant} from './hr-grant.js';
import {portalLink} from './portal-link.js';
import {inbox} from './inbox.js';
import {reconciliation} from './reconciliation.js';
import {finance} from './finance.js';
import {admin} from './admin.js';
import {workflow} from './workflow.js';
import {hrAct} from './hr.js';
import {quarantine} from './ged.js';
import {references} from './references.js';
import {check,decide} from './decisions.js';

export const definitions=[...workflow,...admin,...references,...finance,...reconciliation,portalLink,hrGrant,gedIntake];
export async function operation(c,u,kind,action,input){
  if(typeof kind==='string'&&kind.startsWith('hr_')&&kind!=='hr_grant')return hrAct(c,u,kind.slice(3),action,input);
  if(kind==='workflow_inbox')return inbox(c,u,action,input);
  if(kind==='ged_binary')return privateFile(c,u,action,input);
  if(kind==='ged_check')return quarantine(c,u,action,input);
  const def=definitions.find(d=>d.kind===kind);
  check(def,'operation_inconnue');
  return decide(c,u,def,action,input);
}
