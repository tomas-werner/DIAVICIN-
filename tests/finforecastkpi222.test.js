import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/finforecastkpi.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_FINFORECASTKPI;
a.deepEqual(m.variance(110000,100000).varianceCents,10000);a.equal(m.variance(100,0).variancePct,null);
const k=m.kpi({formula:"encaissé / appels échus",population:"dossiers VEFA échus",period:"2026-12",source:"relevés rapprochés",owner:"finance",numerator:80,denominator:100});a.equal(k.value,.8);a.match(k.justification,/VEFA/);
a.equal(m.kpi({formula:"a/b",population:"x",period:"x",source:"x",owner:"x",numerator:1,denominator:0}).status,"nd");
a.equal(m.dcf({cashFlowsCents:[110000],discountRate:.1,rateSource:"hypothèse approuvée",assumptionVersion:"h1",preparer:"a",approver:"b"}).valueCents,100000);
a.equal(m.dcf({cashFlowsCents:[110000]}).ready,false);console.log("finforecastkpi222 OK");
