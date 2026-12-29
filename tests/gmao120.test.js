import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('gmao.js').DIAVICIN_GMAO;const b=p.build([{module:'SAV',form:'Interventions',record:{Responsable:'A',Date:'2026-01-01',Type:'Préventive'}},{module:'SAV',form:'Tickets',record:{Responsable:'A',Date:'2026-01-01'}},{module:'SAV',form:'Tickets',record:{Statut:'Clôturé',Date:'2025-01-01'}}],'2026-01-02');a.strictEqual(b.interventions,2);a.strictEqual(b.preventives,1);a.strictEqual(b.retards,2);a.strictEqual(b.conflits,1);a.strictEqual(b.auto,0);
console.log('gmao120 OK');
