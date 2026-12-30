import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/accesskeyscdc.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_ACCESSKEYSCDC;
const base={supportId:"B-44",type:"badge",residence:"Résidence A",zone:"hall",activeHolders:[],holder:"resident-1",handoverDate:"2026-12-30",reason:"remise initiale",action:"attribution",preparer:"syndic",approver:"direction"};
const ok=m.assess(base);a.equal(ok.readyForReview,true);a.equal(ok.activationsDone,0);a.equal(ok.writePerformed,false);
a.equal(m.assess({...base,activeHolders:["autre"]}).readyForReview,false);
a.equal(m.assess({...base,activeHolders:["a","b"]}).readyForReview,false);
a.equal(m.assess({...base,action:"revocation"}).readyForReview,false);
a.equal(m.assess({...base,approver:"syndic"}).readyForReview,false);
console.log("accesskeyscdc234 OK");
