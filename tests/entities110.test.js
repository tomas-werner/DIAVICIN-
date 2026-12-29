import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../public/entities.js",import.meta.url),"utf8"),ctx);
const m=ctx.window.DIAVICIN_ENTITIES,b=m.build();
a.strictEqual(b.domaines,13);a.strictEqual(b.relations,7);a.strictEqual(b.auto,0);
a.ok(b.entites>=90);a.ok(m.DOMAINS["Immobilier"].includes("property_unit"));
a.ok(m.RELATIONS.some(r=>r.includes("réservation → contrat")));
console.log("entities110 OK");
