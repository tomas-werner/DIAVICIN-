import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../public/modelmapping.js",import.meta.url),"utf8"),ctx);
const m=ctx.window.DIAVICIN_MODELMAPPING,b=m.build();
a.strictEqual(b.vagues,7);a.strictEqual(b.migresProuves,0);a.ok(m.RULES.length>=4);
console.log("modelmapping116 OK");
