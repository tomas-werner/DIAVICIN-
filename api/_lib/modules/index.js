import {admin} from './admin.js';
import {workflow} from './workflow.js';
import {references} from './references.js';
import {check,decide} from './decisions.js';

export const definitions=[...workflow,...admin,...references];
export async function operation(c,u,kind,action,input){
  const def=definitions.find(d=>d.kind===kind);
  check(def,'operation_inconnue');
  return decide(c,u,def,action,input);
}
