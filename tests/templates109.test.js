import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
for(const f of ["catalog","structure","templates"])vm.runInContext(fs.readFileSync(new URL("../public/"+f+".js",import.meta.url),"utf8"),ctx);
const cat=ctx.window.DIAVICIN_CATALOG,s=ctx.window.DIAVICIN_STRUCTURE,m=ctx.window.DIAVICIN_TEMPLATES;
const b=m.build([],cat.modules,s);
a.strictEqual(b.gabarits,10);a.strictEqual(b.navCouvertes,10);a.strictEqual(b.mapped,29);a.strictEqual(b.formulaires,173);
a.strictEqual(b.ficheProgramme,9);a.strictEqual(b.pieceFinanciere,6);a.strictEqual(b.auto,0);
for(const mod of cat.modules){const t=m.templateFor(mod,s);a.ok(t.colonnes.length>=4,mod.id);a.ok(t.actions.length>=2,mod.id);}
console.log("templates109 OK");
