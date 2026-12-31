import {FIELD_SHAPES,FORM_SHAPES} from './native-contract-data.js';
import {knownForm} from './record-catalog.js';
const SPECIALIZED=new Set(['admin','saas','portails','workflow','compta','referentiels','rh','paie','ged']);
const CLAIM_FORMS=new Set(['stock|Options & réservations','crm|Réservations','ventes|Contrats de réservation','ventes|VEFA & jalons','actes|Actes de vente']);
export const specializedModules=()=>[...SPECIALIZED];
export const needsLotClaim=(module,form)=>CLAIM_FORMS.has(module+'|'+form);
export function recordContract(module,form){
 if(typeof module!=='string'||typeof form!=='string'||!knownForm(module,form)||!Object.hasOwn(FORM_SHAPES,module)||!Object.hasOwn(FORM_SHAPES[module],form))return null;
 const fields=FIELD_SHAPES[FORM_SHAPES[module][form]];
 const specialized=SPECIALIZED.has(module);
 return {module,form,mode:specialized?'specialized_pending':'preview_generic',fields,actions:specialized?[]:['list','create','update','transition'],lotClaim:needsLotClaim(module,form),updatePrepared:!specialized,deleteAllowed:false};
}
export const allowedForm=(module,form)=>recordContract(module,form)?.mode==='preview_generic';
const reserved=k=>k.startsWith('_')||['Statut','__proto__','constructor','prototype'].includes(k);
const decimal=/^-?\d{1,15}(?:[.,]\d{1,8})?$/;
function validDate(v){
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const d=new Date(v+'T00:00:00.000Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;
}
function validField(type,options,v){
 if(v===null||v==='')return true;
 if(type==='select')return typeof v==='string'&&options?.includes(v);
 if(type==='date')return validDate(v);
 if(type==='number')return (typeof v==='string'||typeof v==='number'&&Number.isFinite(v))&&decimal.test(String(v).trim());
 if(type==='email')return typeof v==='string'&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
 if(type==='checkbox')return typeof v==='boolean'||v==='true'||v==='false';
 return typeof v==='string'&&v.length<=10000;
}
export function validateNativeFields(module,form,data){
 const contract=recordContract(module,form);
 if(!contract||contract.mode!=='preview_generic')return {ok:false,error:'formulaire_inconnu'};
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length>200)return {ok:false,error:'donnees_invalides'};
 const fields=new Map(contract.fields.map(x=>[x[0],x]));
 const sanitized=Object.create(null);
 for(const [key,value] of Object.entries(data)){
  if(reserved(key))continue; // auteur/état/version appartiennent au serveur
  const def=fields.get(key);
  if(!def)return {ok:false,error:'champ_hors_contrat'};
  if(!validField(def[1],def[2],value))return {ok:false,error:'champ_invalide'};
  sanitized[key]=value;
 }
 return {ok:true,data:sanitized};
}
