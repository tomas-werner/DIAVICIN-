import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/findebtliquidity.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_FINDEBTLIQUIDITY;
const ok=m.assess({cashCents:1000000,escrowCents:400000,debtServiceCents:300000,covenant:{actual:1.4,threshold:1.2,direction:"min",source:"contrat signé",period:"2026-12"},preparer:"a",approver:"b"});
a.equal(ok.ready,true);a.equal(ok.availableCashCents,600000);a.equal(ok.coverage,2);a.equal(ok.covenantPass,true);a.equal(ok.writePerformed,false);
a.equal(m.assess({cashCents:100,escrowCents:200,debtServiceCents:0,preparer:"a",approver:"a"}).ready,false);
a.equal(m.build().productionAuthorized,false);console.log("findebtliquidity223 OK");
