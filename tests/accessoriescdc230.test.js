import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/accessoriescdc.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_ACCESSORIESCDC;
const base={accessoryId:"P-12",type:"parking",program:"Programme A",activeAssignments:[],assignee:"acquereur-1",priceCents:8000000,paidCents:2000000,documentRef:"acte-1",preparer:"commercial",approver:"direction"};
const ok=m.assess(base);a.equal(ok.readyForAssignment,true);a.equal(ok.remainingCents,6000000);a.equal(ok.salesDone,0);
a.equal(m.assess({...base,activeAssignments:["autre"]}).readyForAssignment,false);
a.equal(m.assess({...base,activeAssignments:["a","b"]}).readyForAssignment,false);
a.equal(m.assess({...base,approver:"commercial"}).readyForAssignment,false);
a.equal(m.assess({...base,paidCents:9000000}).readyForAssignment,false);
console.log("accessoriescdc230 OK");
