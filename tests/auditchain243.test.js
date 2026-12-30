import a from 'node:assert';import {chainEntry,verifyChain} from '../api/_lib/audit-chain.js';
const e1=chainEntry(null,{tenantId:'A',actor:'e@x.local',action:'create',at:'2026-12-30T09:00:00Z',detail:'token=abc123 ok'});
a.equal(e1.ok,true);a.ok(!e1.detail.includes('abc123'));
const e2=chainEntry(e1,{tenantId:'A',actor:'r@x.local',action:'approve',at:'2026-12-30T09:05:00Z'});
a.equal(verifyChain([e1,e2]).ok,true);a.equal(verifyChain([e1,{...e2,action:'delete'}]).ok,false);
a.equal(chainEntry(null,{}).ok,false);console.log('auditchain243 OK');
