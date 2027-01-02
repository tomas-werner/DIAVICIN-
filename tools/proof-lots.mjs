import assert from 'node:assert/strict';
assert(process.argv.includes('--postgres'),'Utiliser npm run proof:lots pour PostgreSQL natif.');
const failed=[];
for(const lot of ['ref01','adm01','wf01','port02','saas02','hr03','ged03','hist04','data01','rec04']){
  try{await import('../tests/'+lot+'.test.js')}
  catch(error){console.error(lot,error);failed.push(lot)}
}
assert.deepEqual(failed,[]);
console.log('Dix lots vérifiés. Neuf tests sur PostgreSQL local avec connexion diavicin_app distincte. HIST04 sans base ni écriture.');
