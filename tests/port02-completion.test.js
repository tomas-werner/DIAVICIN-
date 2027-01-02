import assert from 'node:assert/strict';
import {fixture,actor,id} from './helpers/preview.mjs';
import {operation} from '../api/_lib/modules/index.js';
import {portalStore} from '../api/_lib/portal-store.js';
await fixture(async(db,as)=>{
 const a=actor(11),b=actor(12),u=actor(14,'editor','portal'),x=actor(24,'editor','portal');
 const run=(who,act,input)=>as(who,c=>operation(c,who,'portal_link',act,input));
 const call=(who,view,act,input)=>as(who,c=>portalStore(c,who,view,act,input));
 const forms=[['buyer','crm','Clients / acquéreurs'],['tenant','locatif','Baux'],['coowner','syndic','Copropriétaires'],['supplier','achats','Fournisseurs']];
 for(const [i,[kind,module,form]] of forms.entries()){
  const ref='FICTIF-PORT-'+i,record=id(100+i),dossier=id(200+i);
  await db.query("insert into records(id,company_id,module,form,status,created_by,data) values($1,$2,$3,$4,'Validé',$5,$6)",[record,a.companyId,module,form,u.userId,JSON.stringify({'Référence':ref})]);
  const data={dossier,record,subject:u.userId,kind,recordVersion:1,ref};
  await assert.rejects(run(a,'propose',{data:{...data,recordVersion:2},version:0}),/source_portail_refusee/);
  const p=(await run(a,'propose',{data,version:0})).record;
  assert.equal((await call(u,kind,'list',{})).rows.length,0);
  await run(b,'approve',{code:p.code,version:p.version});
  assert.equal((await call(u,kind,'list',{})).rows[0].id,dossier);
  assert.equal((await call(x,kind,'list',{})).rows.length,0);
  await call(u,'requests','create',{dossierId:dossier,category:'document'});
  await call(u,kind,'withdraw',{dossierId:dossier});
  assert.equal((await call(u,kind,'list',{})).rows.length,0);
 }
});
console.log('PORT02 quatre types liés par décision distincte, accès, demande, retrait et isolation');
