import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/fincostcapital.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_FINCOSTCAPITAL;
const ok=m.wacc({debtWeight:.4,equityWeight:.6,afterTaxDebtCost:.05,equityCost:.12,source:"hypothèses approuvées",assumptionVersion:"h1",preparer:"a",approver:"b"});
a.equal(ok.ready,true);a.ok(Math.abs(ok.value-.092)<1e-12);a.match(ok.substitution,/0\.4/);
a.equal(m.wacc({debtWeight:.4,equityWeight:.5,afterTaxDebtCost:.05,equityCost:.12,source:"x",assumptionVersion:"h1",preparer:"a",approver:"b"}).ready,false);
const comp=m.comparable({values:[10,14,12,20],population:"programmes comparables",period:"2026",exclusions:"suspendus",source:"source datée"});a.equal(comp.median,13);a.match(comp.justification,/exclusions/);
a.equal(m.comparable({values:[1,2]}).status,"nd");console.log("fincostcapital225 OK");
