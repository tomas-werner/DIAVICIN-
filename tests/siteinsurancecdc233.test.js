import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/siteinsurancecdc.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_SITEINSURANCECDC;
const base={program:"Programme A",site:"Chantier A",insurer:"assureur-1",policyRef:"police-1",coverages:["garantie saisie"],startDate:"2026-01-01",endDate:"2026-12-31",reviewDate:"2026-12-30",certificateRef:"attestation-1",premiumCents:1200000,paidCents:300000,criticalReserve:false,preparer:"chantier",validator:"direction"};
const ok=m.assess(base);a.equal(ok.readyForReview,true);a.equal(ok.remainingCents,900000);a.equal(ok.claimsDeclared,0);
a.equal(m.assess({...base,reviewDate:"2027-01-01"}).readyForReview,false);
a.equal(m.assess({...base,certificateRef:""}).readyForReview,false);
a.equal(m.assess({...base,paidCents:1300000}).readyForReview,false);
a.equal(m.assess({...base,validator:"chantier"}).readyForReview,false);
console.log("siteinsurancecdc233 OK");
