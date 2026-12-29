import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('tariffversions.js').DIAVICIN_TARIFFVERSIONS;const b=p.build([{module:'Référentiels',form:'Tarifs',record:{Article:'A',Date:'2026-01-01',Prix:'10.25'}},{module:'Référentiels',form:'Tarifs',record:{Article:'A',Date:'2026-01-01',Prix:20}},{module:'Référentiels',form:'Tarifs',record:{Article:'B'}}]);a.strictEqual(b.versions,3);a.strictEqual(b.chevauchements,1);a.strictEqual(b.sansDate,1);a.strictEqual(b.totalCents,3025);a.strictEqual(b.auto,0);
console.log('tariffversions123 OK');
