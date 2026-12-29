import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('docretention.js').DIAVICIN_DOCRETENTION;const b=p.build([{module:'GED',form:'Documents',record:{'Fin de rétention':'2025-12-31'}},{module:'GED',form:'Documents',record:{'Legal hold':'Oui'}},{module:'GED',form:'Documents',record:{Statut:'Annulé'}}],'2026-01-02');a.strictEqual(b.documents,2);a.strictEqual(b.aRevoir,1);a.strictEqual(b.sansEcheance,1);a.strictEqual(b.legalHold,1);a.strictEqual(b.auto,0);
console.log('docretention121 OK');
