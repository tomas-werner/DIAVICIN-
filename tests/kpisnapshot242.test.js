import a from 'node:assert';import {prepareKpiSnapshot} from '../api/_lib/kpi-snapshot.js';
const base={companyId:'A',kpiCode:'KPI-001',period:'2026-12',formula:'encaissé / appelé',source:'VEFA',justification:'suivi appels de fonds',owner:'e@x.local',validator:'r@x.local',numerator:80,denominator:100};
a.equal(prepareKpiSnapshot(base).value,0.8);a.equal(prepareKpiSnapshot(base).alertProposed,false);
a.equal(prepareKpiSnapshot({...base,threshold:0.9,direction:'min'}).alertProposed,true);
a.equal(prepareKpiSnapshot({...base,denominator:0}).status,'nd');
a.equal(prepareKpiSnapshot({...base,validator:'e@x.local'}).ok,false);
console.log('kpisnapshot242 OK');
