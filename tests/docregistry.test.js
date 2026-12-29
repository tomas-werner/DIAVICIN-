import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/docregistry.js',import.meta.url),'utf8'),ctx);const api=ctx.window.DIAVICIN_DOCREGISTRY;
const r=api.build([{module:'Documents',form:'Documents',record:{Version:'2',Empreinte:'abc',Statut:'Signé'}},{module:'Documents',form:'Contrats',record:{}}]);assert.strictEqual(r.documents,2);assert.strictEqual(r.versions,3);assert.strictEqual(r.sansEmpreinte,1);assert.strictEqual(r.signes,1);
console.log('DIAVICIN GED — registre versions, empreintes et signatures OK');
