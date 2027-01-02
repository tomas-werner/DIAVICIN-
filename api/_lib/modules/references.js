import {check,current} from './decisions.js';
const domain='referentiels';
const code=['Code fictif','ref'];
const fields={
  party:{type:['Qualité',['client','fournisseur','mixte']],identity:['Identifiant fictif unique','ref']},
  site:{type:['Établissement',['siège','agence','chantier']],city:['Ville fictive','ref']},
  item:{type:['Catégorie',['article','service']],unit:['Code unité','ref']},
  tax:{currency:['Devise',['MAD','EUR','USD']],basisPoints:['Taux fictif en points de base','number']},
  bank_ref:{type:['Type',['banque','caisse']],currency:['Devise',['MAD','EUR','USD']]},
  unit:{type:['Unité',['pièce','heure','m²','lot']]},
  merge:{target:['Code tiers conservé','ref']}
};
export const references=Object.entries(fields).map(([kind,extra])=>({
  domain,kind,fields:{code,...extra,from:['Début','date'],to:['Fin','date']},key:d=>d.code,
  async verify(c,u,d){
    const get=async(k,key)=>(await current(c,u,domain,k,key))?.data;
    const covers=x=>x&&x.from<=d.from&&x.to>=d.to;
    check(d.from<=d.to,'validite_inversee');
    if(kind==='tax')check(d.basisPoints<=10000,'taux_hors_limite');
    if(kind==='item')check(covers(await get('unit',d.unit)),'unite_absente_ou_expiree');
    if(kind==='unit'){
      const used=await c.query(`select 1 from (select distinct on(code) data from public.business_events
        where company_id=$1 and domain='referentiels' and kind='item' and phase='approved'
        order by code,version desc) i where data->>'unit'=$2 and (data->>'from'<$3 or data->>'to'>$4) limit 1`,
        [u.companyId,d.code,d.from,d.to]);
      check(!used.rows.length,'unite_utilisee',409);
    }
    if(kind==='party'||kind==='merge'){
      const deps=await c.query(`select 1 from public.business_events where company_id=$1 and domain='referentiels'
        and phase='approved' and kind='merge' and (code=$2 or data->>'target'=$2 or code=$3) limit 1`,[u.companyId,d.code,d.target??null]);
      check(!deps.rows.length,'fusion_deja_liee',409);
    }
    if(kind==='party'){
      const dup=await c.query(`select 1 from public.business_events where company_id=$1 and domain='referentiels'
        and phase='approved' and kind='party' and code<>$2 and data->>'identity'=$3 limit 1`,[u.companyId,d.code,d.identity]);
      check(!dup.rows.length,'tiers_en_double',409);
    }
    if(kind==='merge'){
      const src=await get('party',d.code),dst=await get('party',d.target);
      check(d.code!==d.target&&covers(src)&&covers(dst)&&src.type===dst.type,'fusion_incompatible');
    }
  }
}));
