import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../public/evidencegates.js",import.meta.url),"utf8"),ctx);
const m=ctx.window.DIAVICIN_EVIDENCEGATES,b=m.build();
a.strictEqual(b.familles,4);a.ok(b.preuves>=15);a.strictEqual(b.productionAuthorized,false);
a.strictEqual(m.build([]).productionAuthorized,false);a.strictEqual(m.build([]).portesOuvertes,13);a.strictEqual(b.portesOuvertes,b.portes);
console.log("evidencegates115 OK");
