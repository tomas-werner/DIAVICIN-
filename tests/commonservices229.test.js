import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/commonservices.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_COMMONSERVICES;
const base={residence:"Résidence A",provider:"Prestataire",period:"2026-12",planned:30,done:27,incidents:[],amountCents:150000,preparer:"syndic",validator:"gestion"};
const ok=m.assess(base);a.equal(ok.readyForInvoice,true);a.equal(ok.missing,3);a.equal(ok.completionRatePercent,90);a.equal(ok.paymentsMade,0);
a.equal(m.assess({...base,incidents:[{blocking:true,closed:false}]}).readyForInvoice,false);
a.equal(m.assess({...base,validator:"syndic"}).readyForInvoice,false);
a.equal(m.assess({...base,done:31}).readyForInvoice,false);
console.log("commonservices229 OK");
