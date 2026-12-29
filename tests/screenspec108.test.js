import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
for(const f of ["catalog","structure","screenspec"])
 vm.runInContext(fs.readFileSync(new URL("../public/"+f+".js",import.meta.url),"utf8"),ctx);
const cat=ctx.window.DIAVICIN_CATALOG,s=ctx.window.DIAVICIN_STRUCTURE,m=ctx.window.DIAVICIN_SCREENSPEC;
a.strictEqual(m.RUBRICS.length,13);
const b=m.build([],cat.modules,s);
a.strictEqual(b.modules,29);a.strictEqual(b.ecrans,173);a.strictEqual(b.completes,13);a.strictEqual(b.auto,0);
for(const mod of cat.modules)for(const form of mod.forms){
 const spec=m.specFor(mod,form,s);
 a.strictEqual(Object.keys(spec).length,13,mod.id+"/"+form);
 a.ok(spec.Identification.code.includes("IMM-")||spec.Identification.code.includes("CORE-"),mod.id);
 a.ok(spec.Navigation.includes("→"),mod.id);}
console.log("screenspec108 OK");
