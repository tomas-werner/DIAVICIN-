import a from 'node:assert';import {preparePosting} from '../api/_lib/posting-cgnc.js';
const base={companyId:'A',period:'2026-12',periodStatus:'Ouverte',documentRef:'FAC-1',createdBy:'e@x.local',approver:'r@x.local',lines:[{account:'4111',debitCents:12000,creditCents:0},{account:'7111',debitCents:0,creditCents:10000},{account:'4455',debitCents:0,creditCents:2000}]};
a.equal(preparePosting(base).ok,true);a.equal(preparePosting(base).postingPerformed,false);
a.equal(preparePosting({...base,periodStatus:'Clôturée'}).ok,false);
a.equal(preparePosting({...base,approver:'e@x.local'}).ok,false);
a.equal(preparePosting({...base,lines:[{account:'4111',debitCents:1,creditCents:0},{account:'7111',debitCents:0,creditCents:2}]}).ok,false);
console.log('postingcgnc241 OK');
