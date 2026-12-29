import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL("../public/importcenter.js",import.meta.url),"utf8"),ctx);const m=ctx.window.DIAVICIN_IMPORTCENTER;
const p=m.parseCsv("Référence;Libellé;Montant\nR1;Facture;100,50\nR1;Facture;10");a.strictEqual(p.rows.length,2);
const pl=m.plan(p.rows,["Référence","Libellé"]);a.strictEqual(pl.pret,false);a.strictEqual(pl.erreurs[0].type,"doublon");a.strictEqual(pl.totalCents,11050);a.strictEqual(pl.writePerformed,false);
a.strictEqual(m.plan([{Référence:"R2",Libellé:"Ok",Montant:"1"}],["Référence"]).pret,true);
console.log("importcenter OK");
