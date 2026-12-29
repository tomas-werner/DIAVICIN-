import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/finprovenance.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_FINPROVENANCE;
const base={label:"Appel de fonds VEFA",amountCents:1250000,source:"Échéancier signé",date:"2026-12-29",period:"2026-12",unit:"MAD",scope:"Programme/TF saisis"};
a.equal(m.build().productionAuthorized,false);
a.equal(m.evaluate([{...base,status:"fait_source",documentRef:"GED-1"}]).ready,true);
a.equal(m.evaluate([{...base,status:"derive",formula:"prix × jalon",inputs:["prix","jalon"]}]).ready,true);
a.equal(m.evaluate([{...base,status:"hypothese",version:"v1",owner:"a",approver:"b"}]).ready,true);
a.equal(m.evaluate([{...base,status:"hypothese",version:"v1",owner:"a",approver:"a"}]).ready,false);
const unresolved=m.evaluate([{...base,status:"non_resolu",owner:"a",dueDate:"2027-01-15"}]);a.equal(unresolved.ready,false);a.equal(unresolved.counts.non_resolu,1);
a.equal(m.evaluate([{...base,status:"fait_source"}]).ready,false);a.equal(m.evaluate([]).writePerformed,false);console.log("finprovenance219 OK");
