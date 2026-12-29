import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/kpidict.js',import.meta.url),'utf8'),ctx);
const C=ctx.window.DIAVICIN_KPIDICT,d=C.dictionary(),b=C.build([]);
a.strictEqual(d.length,192);a.strictEqual(b.validated,192);a.strictEqual(b.withFormula,192);a.strictEqual(b.domains,15);
a.ok(d.every(k=>k.statut==='validé'&&k.validePar==='Yassine'&&k.dateValidation==='2026-12-29'&&k.formule&&k.numerateur&&k.unite&&k.justification&&k.source&&k.proprietaire&&k.validateur&&k.test));
a.ok(d.every(k=>!/(à définir|À valider|à écrire)/i.test(k.definition+k.formule+k.unite+k.sens+k.test)));
a.ok(d.every(k=>k.seuilAlerte.includes('paramétrer')&&k.seuilCritique.includes('paramétrer')));
console.log('kpivalidated139 OK');
