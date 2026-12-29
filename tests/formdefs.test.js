import fs from 'node:fs';import assert from 'node:assert';
const window={};
eval(fs.readFileSync(new URL('../public/catalog.js',import.meta.url),'utf8'));
eval(fs.readFileSync(new URL('../public/formdefs.js',import.meta.url),'utf8'));
const mods=window.DIAVICIN_CATALOG.modules,defs=window.DIAVICIN_FORMDEFS;
for(const m of mods){
  assert(defs[m.id], 'module sans champs métier: '+m.id);
  assert(defs[m.id].length>=4,m.id);
  const labels=defs[m.id].map(f=>f[0]);
  assert.equal(new Set(labels).size,labels.length,'doublon '+m.id);
  for(const f of defs[m.id]) if(f[1]==='select')assert(Array.isArray(f[2])&&f[2].length>=2,m.id+'/'+f[0]);
}
console.log('DIAVICIN formulaires détaillés OK',mods.length,'modules couverts');
