import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/finmodelaudit.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_FINMODELAUDIT;
const ok=m.assess({sources:12,assumptions:8,formulas:20,controls:15,openCritical:0,openMajor:1,version:"modele-v1",limits:"hors données réelles",owner:"finance",reviewer:"controle"});
a.equal(ok.readyForReview,true);a.equal(ok.signed,0);a.equal(ok.writePerformed,false);
a.equal(m.assess({sources:1,assumptions:1,formulas:1,controls:1,openCritical:1,openMajor:0,version:"v1",limits:"x",owner:"a",reviewer:"b"}).readyForReview,false);
a.equal(m.assess({sources:1,assumptions:1,formulas:1,controls:1,openCritical:0,openMajor:0,version:"v1",limits:"x",owner:"a",reviewer:"a"}).readyForReview,false);
console.log("finmodelaudit226 OK");
