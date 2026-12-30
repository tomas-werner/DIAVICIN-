import a from "node:assert";import fs from "node:fs";import vm from "node:vm";const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL("../public/equipcontrols.js",import.meta.url),"utf8"),c);const m=c.window.DIAVICIN_EQUIPCONTROLS;
const base={equipmentId:"ASC-1",location:"Résidence A",lastControlDate:"2026-01-15",asOf:"2026-12-30",periodDays:365,periodSource:"paramètre société v1",reportVersion:"rapport-v2",reserves:[],controller:"organisme",validator:"syndic"};
const ok=m.assess(base);a.equal(ok.readyForReview,true);a.equal(ok.nextDue,"2027-01-15");a.equal(ok.overdueDays,0);a.equal(ok.complianceDeclared,0);
a.equal(m.assess({...base,asOf:"2027-02-01"}).status,"en retard");
a.equal(m.assess({...base,asOf:"2027-02-01"}).overdueDays,17);
const nd=m.assess({...base,periodDays:null,periodSource:""});a.equal(nd.nextDue,null);a.equal(nd.status,"nd");a.equal(nd.readyForReview,false);
a.equal(m.assess({...base,reserves:[{severity:"critique",closed:false}]}).readyForReview,false);
a.equal(m.assess({...base,validator:"organisme"}).readyForReview,false);
console.log("equipcontrols228 OK");
