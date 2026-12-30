import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/visitscdc.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_VISITSCDC;
const base={prospect:"prospect-1",lot:"A-12",program:"Programme A",slot:"2026-12-31T10:00",salesperson:"commercial",activeVisits:[],consent:true,report:"intérêt confirmé",nextStep:"proposer dossier",validator:"direction"};
const ok=m.assess(base);a.equal(ok.readyForVisit,true);a.equal(ok.confirmationsSent,0);a.equal(ok.writePerformed,false);
a.equal(m.assess({...base,activeVisits:[{slot:base.slot,salesperson:"commercial",lot:"B-1"}]}).readyForVisit,false);
a.equal(m.assess({...base,activeVisits:[{slot:base.slot,salesperson:"autre",lot:"A-12"}]}).readyForVisit,false);
a.equal(m.assess({...base,consent:false}).readyForVisit,false);
a.equal(m.assess({...base,validator:"commercial"}).readyForVisit,false);
console.log("visitscdc231 OK");
