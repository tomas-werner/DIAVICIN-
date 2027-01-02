import assert from 'node:assert/strict';
assert(process.argv.includes('--postgres'),'Utiliser npm run proof:lots pour PostgreSQL natif.');
const failed=[];
for(const lot of ['fin01-completion','ref01','ref01-completion','adm01','adm01-completion','wf01','wf01-completion','port02','port02-completion','saas02','saas02-completion','hr03','hr03-completion','ged03','ged03-completion','hist04','hist04-completion','data01','data01-completion','rec04','rec04-completion']){
  try{await import('../tests/'+lot+'.test.js')}
  catch(error){console.error(lot,error);failed.push(lot)}
}
assert.deepEqual(failed,[]);
console.log('Onze lots, 21 fichiers ciblés. PostgreSQL natif pour les fixtures, connexion diavicin_app distincte, HIST04 sans écriture.');
