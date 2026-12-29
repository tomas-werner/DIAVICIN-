import a from "node:assert";import fs from "node:fs";import vm from "node:vm";
const load=f=>{const ctx={window:{},module:{exports:{}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),ctx);return ctx.window};
const p=load('agvotes.js').DIAVICIN_AGVOTES;const x=p.tally({'Tantièmes totaux':'1000','Tantièmes présents':'600','Votes pour':'400','Votes contre':'100',Abstentions:'100','Quorum % paramétré':'50','Majorité % paramétrée':'50'});a.strictEqual(x.presencePct,60);a.strictEqual(x.pourPct,80);a.strictEqual(x.quorumAtteint,true);a.strictEqual(p.tally({}).quorumAtteint,null);
console.log('agvotes119 OK');
