import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/finworkingcapital.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_FINWORKINGCAPITAL;
const ok=m.assess({receivablesCents:500000,inventoryCents:900000,payablesCents:300000,advancesCents:100000,annualRevenueCents:3650000,source:"balance rapprochée",period:"2026-12",lever:{action:"revue appels échus",cashImpactCents:120000,owner:"finance",approver:"direction"}});
a.equal(ok.ready,true);a.equal(ok.workingCapitalCents,1000000);a.equal(ok.workingCapitalDays,100);a.equal(ok.actionsExecuted,0);
const nd=m.assess({receivablesCents:1,inventoryCents:2,payablesCents:1,advancesCents:0,source:"x",period:"x",lever:{action:"x",cashImpactCents:1,owner:"a",approver:"b"}});a.equal(nd.workingCapitalDays,null);
a.equal(m.assess({}).ready,false);console.log("finworkingcapital224 OK");
