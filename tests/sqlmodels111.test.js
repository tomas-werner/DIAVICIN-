import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../public/sqlmodels.js",import.meta.url),"utf8"),ctx);
const m=ctx.window.DIAVICIN_SQLMODELS,b=m.build();
a.strictEqual(b.modeles,3);a.deepStrictEqual([...b.tables],[19,162,15]);a.strictEqual(b.auto,0);
a.strictEqual(m.MODELS[0].objets.length,19);a.strictEqual(m.MODELS[1].objets.length,20);a.strictEqual(m.MODELS[2].objets.length,15);
a.ok(m.MODELS[2].isolation.includes("FORCE RLS non appliqué"));
console.log("sqlmodels111 OK");
