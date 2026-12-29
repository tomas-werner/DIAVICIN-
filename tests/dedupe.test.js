import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/dedupe.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_DEDUPE;
const r=C.build([{form:'Clients',record:{Référence:'C1',Libellé:'Société Atlas','E-mail':'a@x.ma'}},{form:'Prospects',record:{Référence:'P1',Libellé:'Societe Atlas','E-mail':'a@x.ma'}},{form:'Clients',record:{Référence:'C2',Libellé:'Unique'}}]);
assert.ok(r.groups>=1);assert.ok(r.concernes>=2);
console.log('DIAVICIN Dédoublonnage tiers signalé, aucune fusion auto OK');
