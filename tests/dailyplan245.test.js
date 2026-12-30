import a from 'node:assert';import {dailyPlan,DAILY_ROUTINE} from '../api/_lib/daily-plan.js';import fs from 'node:fs';
a.equal(DAILY_ROUTINE.length,6);a.equal(dailyPlan({paused:true}).run,false);
a.equal(dailyPlan({freeQuota:false}).deploy,'reporter_fenetre_free');a.equal(dailyPlan({freeQuota:true}).payment,false);
const d=fs.readFileSync(new URL('../docs/PLAN-QUOTIDIEN-DEMAIN.md',import.meta.url),'utf8');
a.ok(d.includes('2026-12-31')&&d.includes('Routine quotidienne'));console.log('dailyplan245 OK');
