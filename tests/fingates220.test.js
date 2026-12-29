import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/fingates.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_FINGATES;
const ok={gate:"modele_integre",builder:"a",reviewer:"b",approver:"c",plugCents:0,unresolvedCount:0,assumptionsApproved:true,formulaIntegrity:true,modelVersion:"m1",assumptionVersion:"h1",balanceBalanced:true,cashTied:true,escrowSeparated:true};
a.equal(m.evaluate(ok).ready,true);a.equal(m.evaluate({...ok,plugCents:1}).ready,false);a.equal(m.evaluate({...ok,reviewer:"a"}).ready,false);
a.equal(m.evaluate({...ok,escrowSeparated:false}).ready,false);a.equal(m.evaluate({...ok,gate:"usage_decisionnel"}).ready,false);
a.equal(m.evaluate({...ok,gate:"usage_decisionnel",limitationsShown:true,sensitivitiesShown:true}).distributed,0);console.log("fingates220 OK");
