import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/conditionreportcdc.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_CONDITIONREPORTCDC;
const base={lease:"bail-1",lot:"A-12",kind:"sortie",date:"2026-12-30",rooms:["salon","cuisine"],metersRef:"compteurs-1",photos:["photo-1"],damages:[{label:"peinture",amountCents:45000,evidenceRef:"devis-1"}],depositCents:200000,proposedRetentionCents:45000,retentionRuleConfigured:true,preparer:"gestion",validator:"direction",tenantSignatory:"locataire-1"};
const ok=m.assess(base);a.equal(ok.readyForReview,true);a.equal(ok.damagesCents,45000);a.equal(ok.proposedRefundCents,155000);a.equal(ok.refundsDone,0);
a.equal(m.assess({...base,damages:[{label:"peinture",amountCents:45000}]}).readyForReview,false);
a.equal(m.assess({...base,proposedRetentionCents:250000}).readyForReview,false);
a.equal(m.assess({...base,retentionRuleConfigured:false}).readyForReview,false);
a.equal(m.assess({...base,validator:"gestion"}).readyForReview,false);
console.log("conditionreportcdc232 OK");
