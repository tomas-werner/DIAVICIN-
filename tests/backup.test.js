import assert from 'node:assert';import fs from 'node:fs';
// Charge backup.js dans un contexte navigateur simulé
globalThis.window={};eval(fs.readFileSync(new URL('../public/backup.js',import.meta.url),'utf8'));
const B=globalThis.window.DIAVICIN_BACKUP;
const store=new Map([['diavicin:stock:Lots','[{"Référence":"L1"}]'],['autre','x']]);
const storage={get length(){return store.size},key:i=>[...store.keys()][i],getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const payload=await B.build(storage);
assert.equal(payload.keys,1);assert.match(payload.sha256,/^[a-f0-9]{64}$/);
assert.equal((await B.verify(payload)).ok,true);
const tampered={...payload,data:{'diavicin:stock:Lots':'[]'}};
assert.equal((await B.verify(tampered)).ok,false);
const store2=new Map();const st2={get length(){return store2.size},key:i=>[...store2.keys()][i],getItem:k=>store2.get(k),setItem:(k,v)=>store2.set(k,v)};
assert.equal(B.restore(st2,payload),1);assert.ok(store2.get('diavicin:stock:Lots').includes('L1'));
console.log('DIAVICIN sauvegarde locale OK (empreinte vérifiée, altération rejetée)');
