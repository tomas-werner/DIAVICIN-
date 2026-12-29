import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../public/screenrecette.js",import.meta.url),"utf8"),ctx);
const m=ctx.window.DIAVICIN_SCREENRECETTE,b=m.build();
const mods=[{name:"A",forms:[{name:"f1"},{name:"f2"}]},{name:"B",forms:[{name:"f3"}]}];
const bb=m.build(mods);a.strictEqual(bb.formulaires,3);a.strictEqual(bb.controles,24);a.strictEqual(bb.signe,0);
const p=m.planFor(mods[0],mods[0].forms[0]);a.strictEqual(p.signe,false);a.strictEqual(p.writePerformed,false);a.strictEqual(p.criteres.length,8);
console.log("screenrecette114 OK");
