import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL("../public/closingops.js",import.meta.url),"utf8"),ctx);const m=ctx.window.DIAVICIN_CLOSINGOPS;
const rows=[{id:"1",statut:"Validé",debitCents:100,creditCents:100},{id:"2",statut:"Brouillon",debitCents:50,creditCents:40,pieceRequise:true}];
const c=m.checklist(rows);a.strictEqual(c.prete,false);a.strictEqual(c.blockers.length,3);a.strictEqual(c.writePerformed,false);
a.strictEqual(m.preview(rows,"2026-12").empreinte,m.preview(rows,"2026-12").empreinte);
a.strictEqual(m.guard("2026-11","2026-12").autorise,true);a.strictEqual(m.guard("2026-12","2026-12").autorise,false);
console.log("closingops OK");
