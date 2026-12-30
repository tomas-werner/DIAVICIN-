import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/recoverycdc.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_RECOVERYCDC;
const base={dueCents:100000,paidCents:25000,dueDate:"2026-11-30",asOf:"2026-12-30",reminders:[{date:"2026-12-10",channel:"email",consent:true}],plan:[37500,37500],preparer:"recouvrement",approver:"finance"};
const ok=m.assess(base);a.equal(ok.readyForPlanApproval,true);a.equal(ok.remainingCents,75000);a.equal(ok.overdueDays,30);a.equal(ok.remindersSent,0);a.equal(ok.writePerformed,false);
a.equal(m.assess({...base,plan:[70000]}).readyForPlanApproval,false);
a.equal(m.assess({...base,approver:"recouvrement"}).readyForPlanApproval,false);
a.equal(m.assess({...base,reminders:[{date:"2026-12-10",channel:"sms",consent:false}]}).readyForPlanApproval,false);
a.equal(m.assess({...base,litigation:{requested:true,reason:"impayé persistant",minOverdueDays:30,decider:"direction"}}).litigationReady,true);
a.equal(m.assess({...base,litigation:{requested:true,minOverdueDays:30,decider:"direction"}}).litigationReady,false);
console.log("recoverycdc227 OK");
